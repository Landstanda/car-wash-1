import { FastifyPluginAsync } from 'fastify';
import { dbClient } from '../index';

export const locationRoutes: FastifyPluginAsync = async (fastify) => {
  // Get all locations
  fastify.get('/', async (request, reply) => {
    try {
      const locations = await dbClient.getLocations();
      return {
        success: true,
        data: locations,
      };
    } catch (error) {
      return reply.code(500).send({
        success: false,
        error: 'Failed to fetch locations',
      });
    }
  });

  // Get location by ID
  fastify.get('/:id', async (request, reply) => {
    try {
      const { id } = request.params as { id: string };
      const location = await dbClient.getLocationById(id);
      
      if (!location) {
        return reply.code(404).send({
          success: false,
          error: 'Location not found',
        });
      }

      return {
        success: true,
        data: location,
      };
    } catch (error) {
      return reply.code(500).send({
        success: false,
        error: 'Failed to fetch location',
      });
    }
  });
}; 