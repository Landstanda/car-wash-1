import { FastifyPluginAsync } from 'fastify';
import { dbClient } from '../index';

export const seedRoutes: FastifyPluginAsync = async (fastify) => {
  // Seed demo data
  fastify.post('/demo-data', async (request, reply) => {
    try {
      await dbClient.seedDemoData();
      return {
        success: true,
        message: 'Demo data seeded successfully',
      };
    } catch (error) {
      console.error('Seed error:', error);
      return reply.code(500).send({
        success: false,
        error: 'Failed to seed demo data',
      });
    }
  });

  // Get system status
  fastify.get('/status', async (request, reply) => {
    try {
      const [
        users,
        washPrograms,
        creditPacks,
        subscriptionPlans,
        locations,
      ] = await Promise.all([
        dbClient.getUserByEmail('demo@sudscity.com'),
        dbClient.getWashPrograms(),
        dbClient.getCreditPacks(),
        dbClient.getSubscriptionPlans(),
        dbClient.getLocations(),
      ]);

      return {
        success: true,
        data: {
          demo_user_exists: !!users,
          wash_programs_count: washPrograms.length,
          credit_packs_count: creditPacks.length,
          subscription_plans_count: subscriptionPlans.length,
          locations_count: locations.length,
        },
      };
    } catch (error) {
      return reply.code(500).send({
        success: false,
        error: 'Failed to get system status',
      });
    }
  });
}; 