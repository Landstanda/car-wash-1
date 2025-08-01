import { FastifyPluginAsync } from 'fastify';
import { dbClient } from '../index';

export const stripeRoutes: FastifyPluginAsync = async (fastify) => {
  // Create checkout session (mock)
  fastify.post('/checkout', async (request, reply) => {
    try {
      const { type, item_id, success_url, cancel_url } = request.body as {
        type: 'credit_pack' | 'subscription';
        item_id: string;
        success_url: string;
        cancel_url: string;
      };

      // Get item details
      let item;
      let amount;
      
      if (type === 'credit_pack') {
        item = await dbClient.getCreditPackById(item_id);
        amount = item?.price || 0;
      } else {
        item = await dbClient.getSubscriptionPlanById(item_id);
        amount = item?.price || 0;
      }

      if (!item) {
        return reply.code(404).send({
          success: false,
          error: 'Item not found',
        });
      }

      // Mock Stripe session
      const sessionId = `cs_mock_${Date.now()}`;
      const sessionUrl = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/mock-checkout?session_id=${sessionId}&type=${type}&item_id=${item_id}&amount=${amount}`;

      return {
        success: true,
        data: {
          session_id: sessionId,
          session_url: sessionUrl,
        },
      };
    } catch (error) {
      console.error('Checkout error:', error);
      return reply.code(500).send({
        success: false,
        error: 'Failed to create checkout session',
      });
    }
  });

  // Webhook handler (mock)
  fastify.post('/webhook', async (request, reply) => {
    try {
      const { session_id, type, item_id } = request.body as {
        session_id: string;
        type: 'credit_pack' | 'subscription';
        item_id: string;
      };

      // In real app, would verify webhook signature
      console.log('Mock Stripe webhook received:', { session_id, type, item_id });

      // Get demo user
      const demoUser = await dbClient.getUserByEmail('demo@sudscity.com');
      if (!demoUser) {
        return reply.code(400).send({
          success: false,
          error: 'User not found',
        });
      }

      if (type === 'credit_pack') {
        const pack = await dbClient.getCreditPackById(item_id);
        if (pack) {
          // Add credits to user
          await dbClient.updateUserCredits(demoUser.id, pack.credits);
          
          // Create order record
          await dbClient.createOrder({
            user_id: demoUser.id,
            type: 'credit_pack',
            item_id: pack.id,
            amount: pack.price,
            status: 'completed',
            payment_intent_id: session_id,
            completed_at: new Date().toISOString(),
          });
        }
      } else if (type === 'subscription') {
        const plan = await dbClient.getSubscriptionPlanById(item_id);
        if (plan) {
          // Update user subscription
          await dbClient.updateUser(demoUser.id, {
            subscriptionId: plan.id,
            subscriptionStatus: 'active',
          });

          // Add monthly credits
          await dbClient.updateUserCredits(demoUser.id, plan.credits_per_month);
          
          // Create order record
          await dbClient.createOrder({
            user_id: demoUser.id,
            type: 'subscription',
            item_id: plan.id,
            amount: plan.price,
            status: 'completed',
            payment_intent_id: session_id,
            completed_at: new Date().toISOString(),
          });
        }
      }

      return {
        success: true,
        message: 'Payment processed successfully',
      };
    } catch (error) {
      console.error('Webhook error:', error);
      return reply.code(500).send({
        success: false,
        error: 'Failed to process webhook',
      });
    }
  });
}; 