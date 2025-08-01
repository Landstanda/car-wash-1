import { FastifyPluginAsync } from 'fastify';
import { dbClient } from '../index';

export const orderRoutes: FastifyPluginAsync = async (fastify) => {
  // Get user orders
  fastify.get('/', async (request, reply) => {
    try {
      // In real app, would get user from JWT token
      const demoUser = await dbClient.getUserByEmail('demo@sudscity.com');
      if (!demoUser) {
        return reply.code(401).send({
          success: false,
          error: 'Not authenticated',
        });
      }

      const orders = await dbClient.getUserOrders(demoUser.id);
      return {
        success: true,
        data: orders,
      };
    } catch (error) {
      return reply.code(500).send({
        success: false,
        error: 'Failed to fetch orders',
      });
    }
  });

  // Get order by ID
  fastify.get('/:id', async (request, reply) => {
    try {
      const { id } = request.params as { id: string };
      const order = await dbClient.getOrderById(id);
      
      if (!order) {
        return reply.code(404).send({
          success: false,
          error: 'Order not found',
        });
      }

      return {
        success: true,
        data: order,
      };
    } catch (error) {
      return reply.code(500).send({
        success: false,
        error: 'Failed to fetch order',
      });
    }
  });
}; 