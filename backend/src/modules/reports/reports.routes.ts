import { FastifyInstance } from 'fastify';
import { pool } from '../../db/pool.js';
import { requireAuth } from '../auth/auth.utils.js';

export async function reportsRoutes(app: FastifyInstance) {
  app.get('/reports/summary', { preHandler: [requireAuth] }, async (request) => {
    const { carrierId, salespersonId } = request.query as {
      carrierId?: string;
      salespersonId?: string;
    };

    const carriersPerf = await pool.query(
      `SELECT
         c.id AS "carrierId",
         c.name AS "carrierName",
         c.sla_target_pct AS "slaTargetPct",
         COUNT(s.id)::int AS "totalShipments",
         COUNT(s.id) FILTER (WHERE s.sla_status = 'ON_TIME')::int AS "onTimeCount",
         COUNT(s.id) FILTER (WHERE s.sla_status IN ('LATE', 'DELIVERED_LATE'))::int AS "lateCount",
         COALESCE(SUM(s.quoted_price), 0)::numeric(12,2) AS "totalQuoted",
         COALESCE(SUM(da.billed_price), 0)::numeric(12,2) AS "totalBilled",
         COALESCE(SUM(da.difference), 0)::numeric(12,2) AS "totalDifference"
       FROM carriers c
       LEFT JOIN shipments s ON s.carrier_id = c.id
       LEFT JOIN dacte_audits da ON da.shipment_id = s.id
       WHERE ($1::uuid IS NULL OR c.id = $1::uuid)
       GROUP BY c.id, c.name, c.sla_target_pct
       ORDER BY c.name ASC`,
      [carrierId || null]
    );

    const divergences = await pool.query(
      `SELECT
         da.divergence_type AS "divergenceType",
         COUNT(*)::int AS "count",
         COALESCE(SUM(da.difference), 0)::numeric(12,2) AS "totalDifference"
       FROM dacte_audits da
       JOIN shipments s ON s.id = da.shipment_id
       WHERE ($1::uuid IS NULL OR s.carrier_id = $1::uuid)
       GROUP BY da.divergence_type
       ORDER BY "totalDifference" DESC`,
      [carrierId || null]
    );

    const bySalesperson = await pool.query(
      `SELECT
         COALESCE(u.name, 'Sem vendedor vinculado') AS "salespersonName",
         COUNT(DISTINCT qr.id)::int AS "quotesCount",
         COUNT(DISTINCT qr.id) FILTER (WHERE qr.is_special_round_trip)::int AS "specialRoundTripCount",
         COUNT(DISTINCT s.id)::int AS "shipmentsCount",
         COALESCE(SUM(s.quoted_price), 0)::numeric(12,2) AS "totalQuoted",
         COALESCE(SUM(da.billed_price), 0)::numeric(12,2) AS "totalBilled"
       FROM quote_requests qr
       LEFT JOIN users u ON u.id = qr.salesperson_id
       LEFT JOIN shipments s ON s.quote_request_id = qr.id
       LEFT JOIN dacte_audits da ON da.shipment_id = s.id
       WHERE ($1::uuid IS NULL OR qr.salesperson_id = $1::uuid)
       GROUP BY u.name
       ORDER BY "quotesCount" DESC`,
      [salespersonId || null]
    );

    return {
      byCarrier: carriersPerf.rows.map((r) => ({
        ...r,
        otdPct:
          r.totalShipments > 0
            ? Number(((r.onTimeCount / r.totalShipments) * 100).toFixed(1))
            : null,
      })),
      byDivergence: divergences.rows,
      bySalesperson: bySalesperson.rows,
    };
  });
}
