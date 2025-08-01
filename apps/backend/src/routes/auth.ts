import { FastifyPluginAsync } from 'fastify';
import { dbClient } from '../index';

export const authRoutes: FastifyPluginAsync = async (fastify) => {
  // Mock login
  fastify.post('/login', async (request, reply) => {
    const { email } = request.body as { email: string; password: string };
    
    let user = await dbClient.getUserByEmail(email);
    if (!user) {
      // Create user if doesn't exist (for demo)
      user = await dbClient.createUser({
        email,
        name: email.split('@')[0],
        credits: 0,
      });
    }

    return {
      success: true,
      data: {
        user,
        token: 'mock-jwt-token',
      },
    };
  });

  // Mock register  
  fastify.post('/register', async (request, reply) => {
    const { email, name, phone } = request.body as { 
      email: string; 
      name: string; 
      phone?: string;
      password: string;
    };

    const existingUser = await dbClient.getUserByEmail(email);
    if (existingUser) {
      return reply.code(400).send({
        success: false,
        error: 'User already exists',
      });
    }

    const user = await dbClient.createUser({
      email,
      name,
      phone,
      credits: 0,
    });

    return {
      success: true,
      data: {
        user,
        token: 'mock-jwt-token',
      },
    };
  });

  // Get current user
  fastify.get('/me', async (request, reply) => {
    // In real app, would validate JWT token
    const demoUser = await dbClient.getUserByEmail('demo@sudscity.com');
    
    if (!demoUser) {
      return reply.code(401).send({
        success: false,
        error: 'Not authenticated',
      });
    }

    return {
      success: true,
      data: { user: demoUser },
    };
  });
}; 