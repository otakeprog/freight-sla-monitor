import { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { randomUUID } from 'node:crypto';
import { pool } from '../../db/pool.js';

const divergenceEnum = z.enum([
  'NONE',
  'CUBAGE_ERROR',
  'WAITING_TIME',
  'ADDRESS_ERROR',
  'RESHIPMENT',
  'RETURN',
  'OTHER',
]);

const createAuditSchema = z.object({
  shipmentId: z.string().min(1, 'Embarque obrigatório'),
  dacteNumber: z.string().optional(),
  billedPrice: z.number().nonnegative('Valor cobrado no DACTE não pode ser negativo'),
  divergenceType: divergenceEnum.default('NONE'),
  notes: z.string().optional(),
  approvedForPay: z.boolean().optional(),
});

export async function dacteAuditRoutes(app: FastifyInstance) {
  app.get('/dacte-audits', async () => {
    const res = await pool.query(
      `SELECT
         da.id,
         da.shipment_id AS "shipmentId",
         s.tracking_code AS "trackingCode",
         s.invoice_number AS "invoiceNumber",
         c.name AS "carrierName",
         qr.control_code AS "quoteControlCode",
         qr.is_special_round_trip AS "isSpecialRoundTrip",
         da.dacte_number AS "dacteNumber",
         da.quoted_price AS "quotedPrice",
         da.billed_price AS "billedPrice",
         da.difference,
         da.divergence_type AS "divergenceType",
         da.notes,
         da.approved_for_pay AS "approvedForPay",
         da.audited_at AS "auditedAt"
       FROM dacte_audits da
       JOIN shipments s ON s.id = da.shipment_id
       JOIN carriers c ON c.id = s.carrier_id
       LEFT JOIN quote_requests qr ON qr.id = s.quote_request_id
       ORDER BY da.audited_at DESC`
    );

    const items = res.rows;
    const summary = {
      totalAudited: items.length,
      totalQuoted: Number(items.reduce((acc, i) => acc + Number(i.quotedPrice), 0).toFixed(2)),
      totalBilled: Number(items.reduce((acc, i) => acc + Number(i.billedPrice), 0).toFixed(2)),
      totalDifference: Number(items.reduce((acc, i) => acc + Number(i.difference), 0).toFixed(2)),
      pendingApproval: items.filter((i) => !i.approvedForPay).length,
      approvedCount: items.filter((i) => i.approvedForPay).length,
    };

    return { summary, items };
  });

  app.post('/dacte-audits', async (request, reply) => {
    const parsed = createAuditSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({
        error: 'Dados da conferência inválidos',
        details: parsed.error.flatten().fieldErrors,
      });
    }

    const d = parsed.data;
    const shipRes = await pool.query(
      'SELECT id, quoted_price AS "quotedPrice" FROM shipments WHERE id = $1',
      [d.shipmentId]
    );
    if (shipRes.rowCount === 0) {
      return reply.code(404).send({ error: 'Embarque não encontrado.' });
    }

    const quotedPrice = Number(shipRes.rows[0].quotedPrice);
    const difference = Number((d.billedPrice - quotedPrice).toFixed(2));
    const hasDivergence = Math.abs(difference) >= 0.01;
    const approvedForPay = d.approvedForPay ?? !hasDivergence;

    if (hasDivergence && d.divergenceType === 'NONE') {
      return reply.code(400).send({
        error: 'Há diferença de valor entre o cotado e o DACTE. Informe o motivo da divergência (divergenceType).',
      });
    }

    const id = randomUUID();

    try {
      const result = await pool.query(
        `INSERT INTO dacte_audits (
           id, shipment_id, dacte_number, quoted_price, billed_price,
           difference, divergence_type, notes, approved_for_pay
         ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
         RETURNING
           id,
           shipment_id AS "shipmentId",
           dacte_number AS "dacteNumber",
           quoted_price AS "quotedPrice",
           billed_price AS "billedPrice",
           difference,
           divergence_type AS "divergenceType",
           notes,
           approved_for_pay AS "approvedForPay",
           audited_at AS "auditedAt"`,
        [
          id,
          d.shipmentId,
          d.dacteNumber ?? null,
          quotedPrice,
          d.billedPrice,
          difference,
          d.divergenceType,
          d.notes ?? null,
          approvedForPay,
        ]
      );

      return reply.code(201).send(result.rows[0]);
    } catch (err: any) {
      if (err?.code === '23505') {
        return reply.code(409).send({ error: 'Este embarque já possui uma conferência de DACTE registrada.' });
      }
      throw err;
    }
  });

  app.patch('/dacte-audits/:id/approve', async (request, reply) => {
    const { id } = request.params as { id: string };
    const result = await pool.query(
      `UPDATE dacte_audits
       SET approved_for_pay = TRUE
       WHERE id = $1
       RETURNING
         id,
         shipment_id AS "shipmentId",
         dacte_number AS "dacteNumber",
         quoted_price AS "quotedPrice",
         billed_price AS "billedPrice",
         difference,
         divergence_type AS "divergenceType",
         approved_for_pay AS "approvedForPay"`,
      [id]
    );

    if (result.rowCount === 0) {
      return reply.code(404).send({ error: 'Conferência de DACTE não encontrada.' });
    }

    return result.rows[0];
  });
}
