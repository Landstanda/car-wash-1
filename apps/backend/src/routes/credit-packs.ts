import { FastifyPluginAsync } from 'fastify';
import { dbClient } from '../index';

export const creditPackRoutes: FastifyPluginAsync = async (fastify) => {
  // Get all credit packs
  fastify.get('/', async (request, reply) => {
    try {
      const packs = await dbClient.getCreditPacks();
      return {
        success: true,
        data: packs,
      };
    } catch (error) {
      return reply.code(500).send({
        success: false,
        error: 'Failed to fetch credit packs',
      });
    }
  });

  // Get credit pack by ID
  fastify.get('/:id', async (request, reply) => {
    try {
      const { id } = request.params as { id: string };
      const pack = await dbClient.getCreditPackById(id);
      
      if (!pack) {
        return reply.code(404).send({
          success: false,
          error: 'Credit pack not found',
        });
      }

      return {
        success: true,
        data: pack,
      };
    } catch (error) {
      return reply.code(500).send({
        success: false,
        error: 'Failed to fetch credit pack',
      });
    }
  });
}; 