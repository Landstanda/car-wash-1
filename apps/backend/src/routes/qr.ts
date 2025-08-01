import { FastifyPluginAsync } from 'fastify';
import { dbClient } from '../index';
import { v4 as uuidv4 } from 'uuid';
import { addMinutes } from 'date-fns';
import QRCode from 'qrcode';

export const qrRoutes: FastifyPluginAsync = async (fastify) => {
  // Generate QR token for wash
  fastify.post('/token', async (request, reply) => {
    try {
      const { wash_program_id, location_id } = request.body as {
        wash_program_id: string;
        location_id?: string;
      };

      // In real app, would get user from JWT token
      const demoUser = await dbClient.getUserByEmail('demo@sudscity.com');
      if (!demoUser) {
        return reply.code(401).send({
          success: false,
          error: 'Not authenticated',
        });
      }

      // Check if user has credits
      if (demoUser.credits <= 0) {
        return reply.code(400).send({
          success: false,
          error: 'Insufficient credits',
        });
      }

      // Get wash program
      const washProgram = await dbClient.getWashProgramById(wash_program_id);
      if (!washProgram) {
        return reply.code(404).send({
          success: false,
          error: 'Wash program not found',
        });
      }

      // Create order for wash
      const order = await dbClient.createOrder({
        user_id: demoUser.id,
        type: 'wash',
        item_id: wash_program_id,
        amount: 0, // Using credits
        credits_used: 1,
        wash_program_id: wash_program_id,
        status: 'pending',
      });

      // Generate QR token (5 minute expiry)
      const token = uuidv4();
      const expiresAt = addMinutes(new Date(), 5);
      
      const qrToken = await dbClient.createQRToken({
        user_id: demoUser.id,
        wash_program_id,
        order_id: order.id,
        token,
        expires_at: expiresAt.toISOString(),
        location_id,
        redeemed: false,
      });

      // Generate QR code image
      const qrCodeUrl = await QRCode.toDataURL(token);

      return {
        success: true,
        data: {
          token,
          qr_code_url: qrCodeUrl,
          wash_program: washProgram,
          expires_at: expiresAt.toISOString(),
          order_id: order.id,
        },
      };
    } catch (error) {
      console.error('QR token generation error:', error);
      return reply.code(500).send({
        success: false,
        error: 'Failed to generate QR token',
      });
    }
  });

  // Redeem QR token
  fastify.post('/redeem/:token', async (request, reply) => {
    try {
      const { token } = request.params as { token: string };

      const qrToken = await dbClient.redeemQRToken(token);
      if (!qrToken) {
        return reply.code(400).send({
          success: false,
          error: 'Invalid or expired token',
        });
      }

      // Update order status
      await dbClient.updateOrderStatus(qrToken.order_id, 'completed');

      // Deduct credit from user
      await dbClient.updateUserCredits(qrToken.user_id, -1);

      // Get wash program for response
      const washProgram = await dbClient.getWashProgramById(qrToken.wash_program_id);

      return {
        success: true,
        data: {
          message: 'Wash activated successfully!',
          wash_program: washProgram,
          redeemed_at: qrToken.redeemed_at,
        },
      };
    } catch (error) {
      console.error('QR redemption error:', error);
      return reply.code(500).send({
        success: false,
        error: 'Failed to redeem token',
      });
    }
  });

  // Get QR token status
  fastify.get('/status/:token', async (request, reply) => {
    try {
      const { token } = request.params as { token: string };

      const qrToken = await dbClient.getQRToken(token);
      if (!qrToken) {
        return reply.code(404).send({
          success: false,
          error: 'Token not found or expired',
        });
      }

      return {
        success: true,
        data: {
          token: qrToken.token,
          redeemed: qrToken.redeemed,
          expires_at: qrToken.expires_at,
          redeemed_at: qrToken.redeemed_at,
        },
      };
    } catch (error) {
      return reply.code(500).send({
        success: false,
        error: 'Failed to check token status',
      });
    }
  });
}; 