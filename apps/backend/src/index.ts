import Fastify from 'fastify';
import cors from '@fastify/cors';
import swagger from '@fastify/swagger';
import swaggerUi from '@fastify/swagger-ui';
import { authRoutes } from './routes/auth';
import { creditPackRoutes } from './routes/credit-packs';
import { subscriptionRoutes } from './routes/subscriptions';
import { washRoutes } from './routes/wash-programs';
import { qrRoutes } from './routes/qr';
import { stripeRoutes } from './routes/stripe';
import { orderRoutes } from './routes/orders';
import { locationRoutes } from './routes/locations';
import { analyticsRoutes } from './routes/analytics';
import { seedRoutes } from './routes/seed';
import { MockDbClient } from './db/mock-db-client';

const PORT = parseInt(process.env.PORT || '8080');
const HOST = '0.0.0.0';

// Initialize database client
export const dbClient = new MockDbClient();

async function buildApp() {
  const fastify = Fastify({
    logger: {
      level: process.env.NODE_ENV === 'production' ? 'warn' : 'info',
    },
  });

  // CORS setup
  const corsOrigins = process.env.CORS_ORIGINS?.split(',') || ['http://localhost:5173'];
  await fastify.register(cors, {
    origin: corsOrigins,
    credentials: true,
  });

  // Swagger documentation
  await fastify.register(swagger, {
    swagger: {
      info: {
        title: 'Travel Clean Car Wash API',
        description: 'API documentation for the Travel Clean car wash PWA demo',
        version: '1.0.0',
      },
      host: process.env.NODE_ENV === 'production' ? 'car-wash-backend.fly.dev' : 'localhost:8080',
      schemes: process.env.NODE_ENV === 'production' ? ['https'] : ['http'],
      consumes: ['application/json'],
      produces: ['application/json'],
      tags: [
        { name: 'auth', description: 'Authentication endpoints' },
        { name: 'credit-packs', description: 'Credit pack management' },
        { name: 'subscriptions', description: 'Subscription management' },
        { name: 'wash-programs', description: 'Wash program endpoints' },
        { name: 'qr', description: 'QR code generation and redemption' },
        { name: 'stripe', description: 'Payment processing' },
        { name: 'orders', description: 'Order management' },
        { name: 'locations', description: 'Location information' },
        { name: 'analytics', description: 'Business intelligence' },
        { name: 'seed', description: 'Demo data seeding' },
      ],
    },
  });

  await fastify.register(swaggerUi, {
    routePrefix: '/docs',
    uiConfig: {
      docExpansion: 'list',
      deepLinking: false,
    },
  });

  // Health check
  fastify.get('/health', async () => {
    return { 
      status: 'ok', 
      timestamp: new Date().toISOString(),
      service: 'Travel Clean Car Wash API',
      version: '1.0.0'
    };
  });

  // API routes
  await fastify.register(authRoutes, { prefix: '/api/auth' });
  await fastify.register(creditPackRoutes, { prefix: '/api/credit-packs' });
  await fastify.register(subscriptionRoutes, { prefix: '/api/subscriptions' });
  await fastify.register(washRoutes, { prefix: '/api/wash-programs' });
  await fastify.register(qrRoutes, { prefix: '/api/qr' });
  await fastify.register(stripeRoutes, { prefix: '/api/stripe' });
  await fastify.register(orderRoutes, { prefix: '/api/orders' });
  await fastify.register(locationRoutes, { prefix: '/api/locations' });
  await fastify.register(analyticsRoutes, { prefix: '/api/analytics' });
  await fastify.register(seedRoutes, { prefix: '/api/seed' });

  return fastify;
}

async function start() {
  try {
    const app = await buildApp();
    
    // Seed demo data on startup
    await dbClient.seedDemoData();
    
    await app.listen({ port: PORT, host: HOST });
    console.log(`🚗 Travel Clean Car Wash API running on http://${HOST}:${PORT}`);
    console.log(`📚 API docs available at http://${HOST}:${PORT}/docs`);
  } catch (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
}

if (require.main === module) {
  start();
}

export { buildApp }; 