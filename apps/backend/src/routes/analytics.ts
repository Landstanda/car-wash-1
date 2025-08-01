import { FastifyPluginAsync } from 'fastify';
import { dbClient } from '../index';
import { Analytics } from '@travel-clean/shared';

export const analyticsRoutes: FastifyPluginAsync = async (fastify) => {
  // Get analytics data
  fastify.get('/', async (request, reply) => {
    try {
      const { period = 'month' } = request.query as { period?: Analytics['period'] };
      
      // In real app, would check admin permissions
      const analytics = await dbClient.getAnalytics(period);
      
      return {
        success: true,
        data: analytics,
      };
    } catch (error) {
      console.error('Analytics error:', error);
      return reply.code(500).send({
        success: false,
        error: 'Failed to fetch analytics',
      });
    }
  });

  // Get dashboard overview
  fastify.get('/dashboard', async (request, reply) => {
    try {
      // Get analytics for different periods
      const [dayAnalytics, weekAnalytics, monthAnalytics] = await Promise.all([
        dbClient.getAnalytics('day'),
        dbClient.getAnalytics('week'),
        dbClient.getAnalytics('month'),
      ]);

      return {
        success: true,
        data: {
          today: dayAnalytics,
          week: weekAnalytics,
          month: monthAnalytics,
        },
      };
    } catch (error) {
      console.error('Dashboard error:', error);
      return reply.code(500).send({
        success: false,
        error: 'Failed to fetch dashboard data',
      });
    }
  });
}; 