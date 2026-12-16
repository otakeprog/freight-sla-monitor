import { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { randomUUID } from 'node:crypto';
import { pool } from '../../db/pool.js';
import { AuthUserPayload, requireAuth } from '../auth/auth.utils.js';

const createQuoteSchema = z.object({
  controlCode: z.string().min(2, 'Código de controle obrigatório'),
  customerName: z.string().min(2, 'Nome do cliente obrigatório'),
  originLocation: z.string().min(2, 'Origem obrigatória'),
  destinationZip: z.string().transform((v) => v.replace(/\D/g, '')).refine((v) => v.length === 8, {
    message: 'CEP de destino deve conter 8 dígitos',
  }),
  destinationCity: z.string().optional(),
  volumesCount: z.number().int().positive().optional(),
  estimatedWeight: z.number().positive().optional(),
  estimatedCubageM3: z.number().positive().optional(),
  cargoValue: z.number().nonnegative('Valor da carga não pode ser negativo'),
  isSpecialRoundTrip: z.boolean().default(false),
  specialReason: z.string().optional(),
  salespersonId: z.string().uuid().optional().nullable(),
});

const logisticsUpdateSchema = z.object({
  volumesCount: z.number().int().positive('Quantidade de volumes obrigatória'),
  estimatedWeight: z.number().positive('Peso estimado obrigatório'),
  estimatedCubageM3: z.number().positive().optional().nullable(),
});

const createProposalSchema = z.object({
  carrierId: z.string().min(1, 'Transportadora obrigatória'),
  quotedPrice: z.number().positive('Valor cotado deve ser maior que zero'),
  deliveryDays: z.number().int().positive('Prazo em dias deve ser maior que zero'),
  modal: z.string().default('RODOVIARIO'),
  notes: z.string().optional(),
});

export async function quotesRoutes(app: FastifyInstance) {
  app.get('/quotes', { preHandler: [requireAuth] }, async () => {
    const quotesRes = await pool.query(
      `SELECT
         qr.id,
         qr.control_code AS "controlCode",
         qr.customer_name AS "customerName",
         qr.origin_location AS "originLocation",
         qr.destination_zip AS "destinationZip",
         qr.destination_city AS "destinationCity",
         qr.volumes_count AS "volumesCount",
         qr.estimated_weight AS "estimatedWeight",
         qr.estimated_cubage_m3 AS "estimatedCubageM3",
         qr.cargo_value AS "cargoValue",
         qr.is_special_round_trip AS "isSpecialRoundTrip",
         qr.special_reason AS "specialReason",
         qr.salesperson_id AS "salespersonId",
         u_sales.name AS "salespersonName",
         qr.logistics_user_id AS "logisticsUserId",
         u_log.name AS "logisticsUserName",
         qr.created_at AS "createdAt"
       FROM quote_requests qr
       LEFT JOIN users u_sales ON u_sales.id = qr.salesperson_id
       LEFT JOIN users u_log ON u_log.id = qr.logistics_user_id
       ORDER BY qr.created_at DESC`
    );

    const proposalsRes = await pool.query(
      `SELECT
         qp.id,
         qp.quote_request_id AS "quoteRequestId",
         qp.carrier_id AS "carrierId",
         c.name AS "carrierName",
         qp.quoted_price AS "quotedPrice",
         qp.delivery_days AS "deliveryDays",
         qp.modal,
         qp.is_winner AS "isWinner",
         qp.notes,
         qp.created_at AS "createdAt"
       FROM quote_proposals qp
       JOIN carriers c ON c.id = qp.carrier_id
       ORDER BY qp.quoted_price ASC`
    );

    const proposalsByQuote = new Map<string, any[]>();
    for (const p of proposalsRes.rows) {
      const list = proposalsByQuote.get(p.quoteRequestId) ?? [];
      list.push(p);
      proposalsByQuote.set(p.quoteRequestId, list);
    }

    return quotesRes.rows.map((q) => ({
      ...q,
      proposals: proposalsByQuote.get(q.id) ?? [],
    }));
  });

  app.post('/quotes', { preHandler: [requireAuth] }, async (request, reply) => {
    const parsed = createQuoteSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({
        error: 'Dados da cotação inválidos',
        details: parsed.error.flatten().fieldErrors,
      });
    }

    const user = request.user as AuthUserPayload;
    const d = parsed.data;
    const id = randomUUID();
    const salespersonId = d.salespersonId ?? (user.role === 'SALES' ? user.sub : null);

    try {
      const result = await pool.query(
        `INSERT INTO quote_requests (
           id, control_code, customer_name, origin_location, destination_zip,
           destination_city, volumes_count, estimated_weight, estimated_cubage_m3,
           cargo_value, is_special_round_trip, special_reason, salesperson_id
         ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
         RETURNING
           id,
           control_code AS "controlCode",
           customer_name AS "customerName",
           origin_location AS "originLocation",
           destination_zip AS "destinationZip",
           destination_city AS "destinationCity",
           volumes_count AS "volumesCount",
           estimated_weight AS "estimatedWeight",
           estimated_cubage_m3 AS "estimatedCubageM3",
           cargo_value AS "cargoValue",
           is_special_round_trip AS "isSpecialRoundTrip",
           special_reason AS "specialReason",
           salesperson_id AS "salespersonId",
           created_at AS "createdAt"`,
        [
          id,
          d.controlCode,
          d.customerName,
          d.originLocation,
          d.destinationZip,
          d.destinationCity ?? null,
          d.volumesCount ?? null,
          d.estimatedWeight ?? null,
          d.estimatedCubageM3 ?? null,
          d.cargoValue,
          d.isSpecialRoundTrip,
          d.specialReason ?? null,
          salespersonId,
        ]
      );
      return reply.code(201).send(result.rows[0]);
    } catch (err: any) {
      if (err?.code === '23505') {
        return reply.code(409).send({ error: 'Já existe uma cotação com este código de controle.' });
      }
      throw err;
    }
  });

  app.patch('/quotes/:id/logistics', { preHandler: [requireAuth] }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const parsed = logisticsUpdateSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({
        error: 'Dados logísticos inválidos',
        details: parsed.error.flatten().fieldErrors,
      });
    }

    const user = request.user as AuthUserPayload;
    const d = parsed.data;
    const result = await pool.query(
      `UPDATE quote_requests
       SET volumes_count = $1,
           estimated_weight = $2,
           estimated_cubage_m3 = $3,
           logistics_user_id = $4
       WHERE id = $5
       RETURNING
         id,
         control_code AS "controlCode",
         volumes_count AS "volumesCount",
         estimated_weight AS "estimatedWeight",
         estimated_cubage_m3 AS "estimatedCubageM3",
         logistics_user_id AS "logisticsUserId"`,
      [d.volumesCount, d.estimatedWeight, d.estimatedCubageM3 ?? null, user.sub, id]
    );

    if (result.rowCount === 0) {
      return reply.code(404).send({ error: 'Cotação não encontrada.' });
    }

    return result.rows[0];
  });

  app.post('/quotes/:id/proposals', { preHandler: [requireAuth] }, async (request, reply) => {
    const { id: quoteRequestId } = request.params as { id: string };
    const parsed = createProposalSchema.safeParse(request.body);

    if (!parsed.success) {
      return reply.code(400).send({
        error: 'Dados da proposta inválidos',
        details: parsed.error.flatten().fieldErrors,
      });
    }

    const quoteCheck = await pool.query('SELECT id FROM quote_requests WHERE id = $1', [quoteRequestId]);
    if (quoteCheck.rowCount === 0) {
      return reply.code(404).send({ error: 'Solicitação de cotação não encontrada.' });
    }

    const proposalId = randomUUID();
    const { carrierId, quotedPrice, deliveryDays, modal, notes } = parsed.data;

    const result = await pool.query(
      `INSERT INTO quote_proposals (
         id, quote_request_id, carrier_id, quoted_price, delivery_days, modal, notes
       ) VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING
         id,
         quote_request_id AS "quoteRequestId",
         carrier_id AS "carrierId",
         quoted_price AS "quotedPrice",
         delivery_days AS "deliveryDays",
         modal,
         is_winner AS "isWinner",
         notes,
         created_at AS "createdAt"`,
      [proposalId, quoteRequestId, carrierId, quotedPrice, deliveryDays, modal, notes ?? null]
    );

    return reply.code(201).send(result.rows[0]);
  });

  app.patch('/quotes/:id/proposals/:proposalId/winner', { preHandler: [requireAuth] }, async (request, reply) => {
    const { id: quoteRequestId, proposalId } = request.params as { id: string; proposalId: string };
    const client = await pool.connect();

    try {
      await client.query('BEGIN');

      const exists = await client.query(
        'SELECT id FROM quote_proposals WHERE id = $1 AND quote_request_id = $2',
        [proposalId, quoteRequestId]
      );
      if (exists.rowCount === 0) {
        await client.query('ROLLBACK');
        return reply.code(404).send({ error: 'Proposta não encontrada para esta cotação.' });
      }

      await client.query(
        'UPDATE quote_proposals SET is_winner = FALSE WHERE quote_request_id = $1',
        [quoteRequestId]
      );

      const updated = await client.query(
        `UPDATE quote_proposals
         SET is_winner = TRUE
         WHERE id = $1 AND quote_request_id = $2
         RETURNING
           id,
           quote_request_id AS "quoteRequestId",
           carrier_id AS "carrierId",
           quoted_price AS "quotedPrice",
           delivery_days AS "deliveryDays",
           modal,
           is_winner AS "isWinner"`,
        [proposalId, quoteRequestId]
      );

      await client.query('COMMIT');
      return updated.rows[0];
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  });
}
