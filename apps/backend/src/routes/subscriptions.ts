import { FastifyPluginAsync } from 'fastify';
import { dbClient } from '../index';

export const subscriptionRoutes: FastifyPluginAsync = async (fastify) => {
  // Get all subscription plans
  fastify.get('/', async (request, reply) => {
    try {
      const plans = await dbClient.getSubscriptionPlans();
      return {
        success: true,
        data: plans,
      };
    } catch (error) {
      return reply.code(500).send({
        success: false,
        error: 'Failed to fetch subscription plans',
      });
    }
  });

  // Get subscription plan by ID
  fastify.get('/:id', async (request, reply) => {
    try {
      const { id } = request.params as { id: string };
      const plan = await dbClient.getSubscriptionPlanById(id);
      
      if (!plan) {
        return reply.code(404).send({
          success: false,
          error: 'Subscription plan not found',
        });
      }

      return {
        success: true,
        data: plan,
      };
    } catch (error) {
      return reply.code(500).send({
        success: false,
        error: 'Failed to fetch subscription plan',
      });
    }
  });
}; 