import { FastifyPluginAsync } from 'fastify';
import { dbClient } from '../index';

export const washRoutes: FastifyPluginAsync = async (fastify) => {
  // Get all wash programs
  fastify.get('/', async (request, reply) => {
    try {
      const programs = await dbClient.getWashPrograms();
      return {
        success: true,
        data: programs,
      };
    } catch (error) {
      return reply.code(500).send({
        success: false,
        error: 'Failed to fetch wash programs',
      });
    }
  });

  // Get wash program by ID
  fastify.get('/:id', async (request, reply) => {
    try {
      const { id } = request.params as { id: string };
      const program = await dbClient.getWashProgramById(id);
      
      if (!program) {
        return reply.code(404).send({
          success: false,
          error: 'Wash program not found',
        });
      }

      return {
        success: true,
        data: program,
      };
    } catch (error) {
      return reply.code(500).send({
        success: false,
        error: 'Failed to fetch wash program',
      });
    }
  });
}; 