import { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { randomUUID } from 'node:crypto';
import { pool } from '../../db/pool.js';

const createCarrierSchema = z.object({
  name: z.string().min(2, 'Nome da transportadora obrigatório'),
  cnpj: z.string().transform((val) => val.replace(/\D/g, '')).refine((val) => val.length === 14, {
    message: 'CNPJ deve conter 14 dígitos numéricos',
  }),
  serviceType: z.string().default('FRACIONADO'),
  slaTargetPct: z.number().min(0).max(100).default(95),
});

export async function carriersRoutes(app: FastifyInstance) {
  app.get('/carriers', async () => {
    const result = await pool.query(
      'SELECT id, name, cnpj, service_type AS "serviceType", sla_target_pct AS "slaTargetPct", active, created_at AS "createdAt" FROM carriers ORDER BY name ASC'
    );
    return result.rows;
  });

  app.post('/carriers', async (request, reply) => {
    const parsed = createCarrierSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({
        error: 'Dados inválidos',
        details: parsed.error.flatten().fieldErrors,
      });
    }

    const { name, cnpj, serviceType, slaTargetPct } = parsed.data;
    const id = randomUUID();

    try {
      const result = await pool.query(
        `INSERT INTO carriers (id, name, cnpj, service_type, sla_target_pct)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING id, name, cnpj, service_type AS "serviceType", sla_target_pct AS "slaTargetPct", active, created_at AS "createdAt"`,
        [id, name, cnpj, serviceType, slaTargetPct]
      );
      return reply.code(201).send(result.rows[0]);
    } catch (err: any) {
      if (err?.code === '23505') {
        return reply.code(409).send({ error: 'Já existe uma transportadora cadastrada com este CNPJ.' });
      }
      throw err;
    }
  });
}
