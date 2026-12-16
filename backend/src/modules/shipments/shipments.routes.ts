import { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { randomUUID } from 'node:crypto';
import { pool } from '../../db/pool.js';

type SlaStatus = 'ON_TIME' | 'AT_RISK' | 'LATE' | 'DELIVERED_LATE';

function computeSlaStatus(params: {
  shippedAt: Date;
  estimatedDeliveryAt: Date;
  deliveredAt: Date | null;
  hasCriticalException: boolean;
  now?: Date;
}): SlaStatus {
  const now = params.now ?? new Date();

  if (params.deliveredAt) {
    return params.deliveredAt.getTime() <= params.estimatedDeliveryAt.getTime()
      ? 'ON_TIME'
      : 'DELIVERED_LATE';
  }

  if (params.hasCriticalException || now.getTime() > params.estimatedDeliveryAt.getTime()) {
    return 'LATE';
  }

  const remainingMs = params.estimatedDeliveryAt.getTime() - now.getTime();
  const twentyFourHoursMs = 24 * 60 * 60 * 1000;
  if (remainingMs <= twentyFourHoursMs) {
    return 'AT_RISK';
  }

  return 'ON_TIME';
}

const createShipmentSchema = z.object({
  trackingCode: z.string().min(3, 'Código de rastreio obrigatório'),
  invoiceNumber: z.string().optional(),
  quoteRequestId: z.string().optional(),
  quoteProposalId: z.string().optional(),
  carrierId: z.string().min(1, 'Transportadora obrigatória'),
  destinationZip: z.string().transform((v) => v.replace(/\D/g, '')).refine((v) => v.length === 8, {
    message: 'CEP de destino deve conter 8 dígitos',
  }),
  actualWeight: z.number().positive('Peso real deve ser maior que zero'),
  actualCubageM3: z.number().positive().optional(),
  quotedPrice: z.number().nonnegative('Valor cotado não pode ser negativo'),
  deliveryDays: z.number().int().positive().default(3),
  shippedAt: z.string().datetime().optional(),
});

const createEventSchema = z.object({
  eventCode: z.string().min(2, 'Código da ocorrência obrigatório'),
  description: z.string().min(2, 'Descrição obrigatória'),
  occurredAt: z.string().datetime().optional(),
  isException: z.boolean().default(false),
});

const deliverSchema = z.object({
  deliveredAt: z.string().datetime().optional(),
});

export async function shipmentsRoutes(app: FastifyInstance) {
  app.get('/shipments', async (request) => {
    const { status } = request.query as { status?: string };

    const shipmentsRes = await pool.query(
      `SELECT
         s.id,
         s.tracking_code AS "trackingCode",
         s.invoice_number AS "invoiceNumber",
         s.quote_request_id AS "quoteRequestId",
         qr.control_code AS "quoteControlCode",
         qr.customer_name AS "customerName",
         qr.estimated_weight AS "estimatedWeight",
         qr.estimated_cubage_m3 AS "estimatedCubageM3",
         qr.is_special_round_trip AS "isSpecialRoundTrip",
         qr.special_reason AS "specialReason",
         s.quote_proposal_id AS "quoteProposalId",
         s.carrier_id AS "carrierId",
         c.name AS "carrierName",
         c.sla_target_pct AS "carrierSlaTargetPct",
         s.destination_zip AS "destinationZip",
         s.actual_weight AS "actualWeight",
         s.actual_cubage_m3 AS "actualCubageM3",
         s.quoted_price AS "quotedPrice",
         s.shipped_at AS "shippedAt",
         s.estimated_delivery_at AS "estimatedDeliveryAt",
         s.delivered_at AS "deliveredAt",
         s.returned_at AS "returnedAt",
         s.sla_status AS "storedSlaStatus",
         s.created_at AS "createdAt"
       FROM shipments s
       JOIN carriers c ON c.id = s.carrier_id
       LEFT JOIN quote_requests qr ON qr.id = s.quote_request_id
       ORDER BY s.created_at DESC`
    );

    const eventsRes = await pool.query(
      `SELECT
         id,
         shipment_id AS "shipmentId",
         event_code AS "eventCode",
         description,
         occurred_at AS "occurredAt",
         is_exception AS "isException"
       FROM shipment_events
       ORDER BY occurred_at DESC`
    );

    const eventsByShipment = new Map<string, any[]>();
    for (const ev of eventsRes.rows) {
      const list = eventsByShipment.get(ev.shipmentId) ?? [];
      list.push(ev);
      eventsByShipment.set(ev.shipmentId, list);
    }

    const enriched = shipmentsRes.rows.map((s) => {
      const events = eventsByShipment.get(s.id) ?? [];
      const hasCriticalException = events.some((e) => Boolean(e.isException));
      const slaStatus = computeSlaStatus({
        shippedAt: new Date(s.shippedAt),
        estimatedDeliveryAt: new Date(s.estimatedDeliveryAt),
        deliveredAt: s.deliveredAt ? new Date(s.deliveredAt) : null,
        hasCriticalException,
      });

      const weightDiffKg =
        s.estimatedWeight !== null && s.estimatedWeight !== undefined
          ? Number((Number(s.actualWeight) - Number(s.estimatedWeight)).toFixed(3))
          : null;

      return {
        ...s,
        slaStatus,
        weightDiffKg,
        events,
      };
    });

    const summary = {
      total: enriched.length,
      onTime: enriched.filter((x) => x.slaStatus === 'ON_TIME').length,
      atRisk: enriched.filter((x) => x.slaStatus === 'AT_RISK').length,
      late: enriched.filter((x) => x.slaStatus === 'LATE').length,
      deliveredLate: enriched.filter((x) => x.slaStatus === 'DELIVERED_LATE').length,
    };

    const filtered = status ? enriched.filter((x) => x.slaStatus === status) : enriched;

    return {
      summary,
      items: filtered,
    };
  });

  app.post('/shipments', async (request, reply) => {
    const parsed = createShipmentSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({
        error: 'Dados do embarque inválidos',
        details: parsed.error.flatten().fieldErrors,
      });
    }

    const d = parsed.data;
    const carrierCheck = await pool.query('SELECT id FROM carriers WHERE id = $1', [d.carrierId]);
    if (carrierCheck.rowCount === 0) {
      return reply.code(404).send({ error: 'Transportadora não encontrada.' });
    }

    const shippedAt = d.shippedAt ? new Date(d.shippedAt) : new Date();
    const estimatedDeliveryAt = new Date(
      shippedAt.getTime() + d.deliveryDays * 24 * 60 * 60 * 1000
    );

    const slaStatus = computeSlaStatus({
      shippedAt,
      estimatedDeliveryAt,
      deliveredAt: null,
      hasCriticalException: false,
    });

    const id = randomUUID();

    try {
      const result = await pool.query(
        `INSERT INTO shipments (
           id, tracking_code, invoice_number, quote_request_id, quote_proposal_id,
           carrier_id, destination_zip, actual_weight, actual_cubage_m3,
           quoted_price, shipped_at, estimated_delivery_at, sla_status
         ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
         RETURNING
           id,
           tracking_code AS "trackingCode",
           invoice_number AS "invoiceNumber",
           quote_request_id AS "quoteRequestId",
           quote_proposal_id AS "quoteProposalId",
           carrier_id AS "carrierId",
           destination_zip AS "destinationZip",
           actual_weight AS "actualWeight",
           actual_cubage_m3 AS "actualCubageM3",
           quoted_price AS "quotedPrice",
           shipped_at AS "shippedAt",
           estimated_delivery_at AS "estimatedDeliveryAt",
           sla_status AS "slaStatus",
           created_at AS "createdAt"`,
        [
          id,
          d.trackingCode,
          d.invoiceNumber ?? null,
          d.quoteRequestId ?? null,
          d.quoteProposalId ?? null,
          d.carrierId,
          d.destinationZip,
          d.actualWeight,
          d.actualCubageM3 ?? null,
          d.quotedPrice,
          shippedAt.toISOString(),
          estimatedDeliveryAt.toISOString(),
          slaStatus,
        ]
      );

      await pool.query(
        `INSERT INTO shipment_events (id, shipment_id, event_code, description, occurred_at, is_exception)
         VALUES ($1, $2, 'EXPEDITED', 'Embarque expedido e NF vinculada', $3, FALSE)`,
        [randomUUID(), id, shippedAt.toISOString()]
      );

      return reply.code(201).send(result.rows[0]);
    } catch (err: any) {
      if (err?.code === '23505') {
        return reply.code(409).send({ error: 'Já existe um embarque com este código de rastreio.' });
      }
      throw err;
    }
  });

  app.post('/shipments/:id/events', async (request, reply) => {
    const { id: shipmentId } = request.params as { id: string };
    const parsed = createEventSchema.safeParse(request.body);

    if (!parsed.success) {
      return reply.code(400).send({
        error: 'Dados da ocorrência inválidos',
        details: parsed.error.flatten().fieldErrors,
      });
    }

    const shipRes = await pool.query(
      `SELECT id, shipped_at AS "shippedAt", estimated_delivery_at AS "estimatedDeliveryAt", delivered_at AS "deliveredAt"
       FROM shipments WHERE id = $1`,
      [shipmentId]
    );
    if (shipRes.rowCount === 0) {
      return reply.code(404).send({ error: 'Embarque não encontrado.' });
    }

    const eventId = randomUUID();
    const occurredAt = parsed.data.occurredAt ? new Date(parsed.data.occurredAt) : new Date();

    const evResult = await pool.query(
      `INSERT INTO shipment_events (id, shipment_id, event_code, description, occurred_at, is_exception)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING
         id,
         shipment_id AS "shipmentId",
         event_code AS "eventCode",
         description,
         occurred_at AS "occurredAt",
         is_exception AS "isException"`,
      [
        eventId,
        shipmentId,
        parsed.data.eventCode,
        parsed.data.description,
        occurredAt.toISOString(),
        parsed.data.isException,
      ]
    );

    const exRes = await pool.query(
      'SELECT COUNT(*)::int AS cnt FROM shipment_events WHERE shipment_id = $1 AND is_exception = TRUE',
      [shipmentId]
    );
    const hasCriticalException = (exRes.rows[0]?.cnt ?? 0) > 0;
    const ship = shipRes.rows[0];
    const nextSla = computeSlaStatus({
      shippedAt: new Date(ship.shippedAt),
      estimatedDeliveryAt: new Date(ship.estimatedDeliveryAt),
      deliveredAt: ship.deliveredAt ? new Date(ship.deliveredAt) : null,
      hasCriticalException,
    });

    await pool.query('UPDATE shipments SET sla_status = $1 WHERE id = $2', [nextSla, shipmentId]);

    return reply.code(201).send({
      event: evResult.rows[0],
      slaStatus: nextSla,
    });
  });

  app.patch('/shipments/:id/deliver', async (request, reply) => {
    const { id: shipmentId } = request.params as { id: string };
    const parsed = deliverSchema.safeParse(request.body ?? {});
    if (!parsed.success) {
      return reply.code(400).send({ error: 'Data de entrega inválida' });
    }

    const shipRes = await pool.query(
      `SELECT id, shipped_at AS "shippedAt", estimated_delivery_at AS "estimatedDeliveryAt"
       FROM shipments WHERE id = $1`,
      [shipmentId]
    );
    if (shipRes.rowCount === 0) {
      return reply.code(404).send({ error: 'Embarque não encontrado.' });
    }

    const deliveredAt = parsed.data.deliveredAt ? new Date(parsed.data.deliveredAt) : new Date();
    const ship = shipRes.rows[0];
    const slaStatus = computeSlaStatus({
      shippedAt: new Date(ship.shippedAt),
      estimatedDeliveryAt: new Date(ship.estimatedDeliveryAt),
      deliveredAt,
      hasCriticalException: false,
    });

    const updated = await pool.query(
      `UPDATE shipments
       SET delivered_at = $1, sla_status = $2
       WHERE id = $3
       RETURNING
         id,
         tracking_code AS "trackingCode",
         delivered_at AS "deliveredAt",
         sla_status AS "slaStatus"`,
      [deliveredAt.toISOString(), slaStatus, shipmentId]
    );

    return updated.rows[0];
  });
}
