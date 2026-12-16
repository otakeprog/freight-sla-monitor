import { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { randomUUID } from 'node:crypto';
import { pool } from '../../db/pool.js';
import { hashPassword, requireAuth } from '../auth/auth.utils.js';

const createUserSchema = z.object({
  name: z.string().min(2, 'Nome obrigatório'),
  email: z.string().email('E-mail inválido'),
  password: z.string().min(6, 'A senha deve ter pelo menos 6 caracteres'),
  role: z.enum(['SALES', 'LOGISTICS', 'ADMIN']),
});

export async function usersRoutes(app: FastifyInstance) {
  app.get('/users', { preHandler: [requireAuth] }, async (request) => {
    const { role } = request.query as { role?: string };
    if (role) {
      const res = await pool.query(
        'SELECT id, name, email, role, active, created_at AS "createdAt" FROM users WHERE role = $1 ORDER BY name ASC',
        [role]
      );
      return res.rows;
    }
    const res = await pool.query(
      'SELECT id, name, email, role, active, created_at AS "createdAt" FROM users ORDER BY name ASC'
    );
    return res.rows;
  });

  app.post('/users', { preHandler: [requireAuth] }, async (request, reply) => {
    const parsed = createUserSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({
        error: 'Dados do usuário inválidos',
        details: parsed.error.flatten().fieldErrors,
      });
    }

    const { name, email, password, role } = parsed.data;
    const id = randomUUID();
    const passwordHash = hashPassword(password);

    try {
      const res = await pool.query(
        `INSERT INTO users (id, name, email, password_hash, role)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING id, name, email, role, active, created_at AS "createdAt"`,
        [id, name, email.toLowerCase().trim(), passwordHash, role]
      );
      return reply.code(201).send(res.rows[0]);
    } catch (err: any) {
      if (err?.code === '23505') {
        return reply.code(409).send({ error: 'Já existe um usuário cadastrado com este e-mail.' });
      }
      throw err;
    }
  });
}
