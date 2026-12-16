import 'dotenv/config';
import Fastify from 'fastify';
import cors from '@fastify/cors';
import fastifyJwt from '@fastify/jwt';
import { pool } from './db/pool.js';
import { authRoutes } from './modules/auth/auth.routes.js';
import { usersRoutes } from './modules/users/users.routes.js';
import { carriersRoutes } from './modules/carriers/carriers.routes.js';
import { quotesRoutes } from './modules/quotes/quotes.routes.js';
import { shipmentsRoutes } from './modules/shipments/shipments.routes.js';
import { dacteAuditRoutes } from './modules/dacte-audit/dacte-audit.routes.js';
import { reportsRoutes } from './modules/reports/reports.routes.js';

const app = Fastify({ logger: true });

app.register(cors, { origin: true });
app.register(fastifyJwt, {
  secret: process.env.JWT_SECRET || 'freight-sla-dev-secret-2026',
});

app.register(authRoutes);
app.register(usersRoutes);
app.register(carriersRoutes);
app.register(quotesRoutes);
app.register(shipmentsRoutes);
app.register(dacteAuditRoutes);
app.register(reportsRoutes);

app.get('/health', async (_request, reply) => {
  try {
    const result = await pool.query('SELECT NOW() AS now');
    return {
      status: 'ok',
      database: 'connected',
      timestamp: result.rows[0].now,
    };
  } catch (err) {
    reply.code(500);
    return {
      status: 'error',
      database: 'disconnected',
      message: err instanceof Error ? err.message : 'Unknown error',
    };
  }
});

const port = Number(process.env.PORT || 3333);

app.listen({ port, host: '0.0.0.0' }).catch((err) => {
  app.log.error(err);
  process.exit(1);
});
