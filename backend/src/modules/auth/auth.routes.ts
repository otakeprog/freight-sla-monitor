import { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { randomUUID } from 'node:crypto';
import { pool } from '../../db/pool.js';
import { hashPassword, requireAuth, verifyPassword } from './auth.utils.js';

const loginSchema = z.object({
  email: z.string().email('E-mail inválido'),
  password: z.string().min(4, 'Senha obrigatória'),
});

const setupSchema = z.object({
  name: z.string().min(2, 'Nome obrigatório'),
  email: z.string().email('E-mail inválido'),
  password: z.string().min(6, 'A senha deve ter pelo menos 6 caracteres'),
});

export async function authRoutes(app: FastifyInstance) {
  // Permite criar o primeiro administrador se ainda não houver usuários no banco
  app.post('/auth/setup-admin', async (request, reply) => {
    const countRes = await pool.query('SELECT COUNT(*)::int AS cnt FROM users');
    if ((countRes.rows[0]?.cnt ?? 0) > 0) {
      return reply.code(403).send({ error: 'Já existem usuários cadastrados. Faça login para criar novos.' });
    }

    const parsed = setupSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: 'Dados inválidos', details: parsed.error.flatten().fieldErrors });
    }

    const { name, email, password } = parsed.data;
    const id = randomUUID();
    const normalizedEmail = email.toLowerCase().trim();
    const passwordHash = hashPassword(password);

    const res = await pool.query(
      `INSERT INTO users (id, name, email, password_hash, role)
       VALUES ($1, $2, $3, $4, 'ADMIN')
       RETURNING id, name, email, role`,
      [id, name, normalizedEmail, passwordHash]
    );

    const user = res.rows[0];
    const token = app.jwt.sign({
      sub: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    });

    return reply.code(201).send({ token, user });
  });

  app.post('/auth/login', async (request, reply) => {
    const parsed = loginSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({ error: 'Informe e-mail e senha válidos.' });
    }

    const normalizedEmail = parsed.data.email.toLowerCase().trim();
    const res = await pool.query(
      'SELECT id, name, email, password_hash AS "passwordHash", role, active FROM users WHERE email = $1',
      [normalizedEmail]
    );

    if (res.rowCount === 0) {
      return reply.code(401).send({ error: 'E-mail ou senha inválidos.' });
    }

    const user = res.rows[0];
    if (!user.active) {
      return reply.code(403).send({ error: 'Usuário inativo. Contate o administrador.' });
    }

    const valid = verifyPassword(parsed.data.password, user.passwordHash);
    if (!valid) {
      return reply.code(401).send({ error: 'E-mail ou senha inválidos.' });
    }

    const token = app.jwt.sign({
      sub: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    });

    return {
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    };
  });

  app.get('/auth/me', { preHandler: [requireAuth] }, async (request) => {
    return { user: request.user };
  });
}
