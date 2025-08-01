import { DbClient } from '@travel-clean/shared';
import {
  User,
  WashProgram,
  CreditPack,
  SubscriptionPlan,
  Order,
  QRToken,
  Location,
  Analytics,
} from '@travel-clean/shared';
import { v4 as uuidv4 } from 'uuid';
import { addMinutes, isAfter } from 'date-fns';
import * as fs from 'fs';
import * as path from 'path';

interface MockData {
  users: User[];
  washPrograms: WashProgram[];
  creditPacks: CreditPack[];
  subscriptionPlans: SubscriptionPlan[];
  orders: Order[];
  qrTokens: QRToken[];
  locations: Location[];
}

export class MockDbClient implements DbClient {
  private data: MockData;
  private dataFile: string;

  constructor() {
    this.dataFile = path.join(process.cwd(), 'data.json');
    this.loadData();
  }

  private loadData(): void {
    try {
      if (fs.existsSync(this.dataFile)) {
        const fileContent = fs.readFileSync(this.dataFile, 'utf-8');
        this.data = JSON.parse(fileContent);
      } else {
        this.data = this.getDefaultData();
      }
    } catch (error) {
      console.warn('Failed to load data file, using defaults:', error);
      this.data = this.getDefaultData();
    }
  }

  private saveData(): void {
    try {
      fs.writeFileSync(this.dataFile, JSON.stringify(this.data, null, 2));
    } catch (error) {
      console.error('Failed to save data:', error);
    }
  }

  private getDefaultData(): MockData {
    return {
      users: [],
      washPrograms: [],
      creditPacks: [],
      subscriptionPlans: [],
      orders: [],
      qrTokens: [],
      locations: [],
    };
  }

  // User operations
  async createUser(userData: Omit<User, 'id' | 'created_at' | 'updated_at'>): Promise<User> {
    const now = new Date().toISOString();
    const user: User = {
      id: uuidv4(),
      ...userData,
      created_at: now,
      updated_at: now,
    };
    this.data.users.push(user);
    this.saveData();
    return user;
  }

  async getUserById(id: string): Promise<User | null> {
    return this.data.users.find(user => user.id === id) || null;
  }

  async getUserByEmail(email: string): Promise<User | null> {
    return this.data.users.find(user => user.email === email) || null;
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User> {
    const userIndex = this.data.users.findIndex(user => user.id === id);
    if (userIndex === -1) {
      throw new Error('User not found');
    }
    
    this.data.users[userIndex] = {
      ...this.data.users[userIndex],
      ...updates,
      updated_at: new Date().toISOString(),
    };
    
    this.saveData();
    return this.data.users[userIndex];
  }

  async updateUserCredits(id: string, creditsChange: number): Promise<User> {
    const user = await this.getUserById(id);
    if (!user) {
      throw new Error('User not found');
    }
    
    const newCredits = user.credits + creditsChange;
    if (newCredits < 0) {
      throw new Error('Insufficient credits');
    }
    
    return this.updateUser(id, { credits: newCredits });
  }

  // Wash programs
  async getWashPrograms(): Promise<WashProgram[]> {
    return this.data.washPrograms.filter(program => program.active);
  }

  async getWashProgramById(id: string): Promise<WashProgram | null> {
    return this.data.washPrograms.find(program => program.id === id) || null;
  }

  // Credit packs
  async getCreditPacks(): Promise<CreditPack[]> {
    return this.data.creditPacks;
  }

  async getCreditPackById(id: string): Promise<CreditPack | null> {
    return this.data.creditPacks.find(pack => pack.id === id) || null;
  }

  // Subscription plans
  async getSubscriptionPlans(): Promise<SubscriptionPlan[]> {
    return this.data.subscriptionPlans;
  }

  async getSubscriptionPlanById(id: string): Promise<SubscriptionPlan | null> {
    return this.data.subscriptionPlans.find(plan => plan.id === id) || null;
  }

  // Orders
  async createOrder(orderData: Omit<Order, 'id' | 'created_at'>): Promise<Order> {
    const order: Order = {
      id: uuidv4(),
      ...orderData,
      created_at: new Date().toISOString(),
    };
    this.data.orders.push(order);
    this.saveData();
    return order;
  }

  async getOrderById(id: string): Promise<Order | null> {
    return this.data.orders.find(order => order.id === id) || null;
  }

  async getUserOrders(userId: string): Promise<Order[]> {
    return this.data.orders.filter(order => order.user_id === userId)
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  }

  async updateOrderStatus(id: string, status: Order['status']): Promise<Order> {
    const orderIndex = this.data.orders.findIndex(order => order.id === id);
    if (orderIndex === -1) {
      throw new Error('Order not found');
    }
    
    this.data.orders[orderIndex] = {
      ...this.data.orders[orderIndex],
      status,
      completed_at: status === 'completed' ? new Date().toISOString() : undefined,
    };
    
    this.saveData();
    return this.data.orders[orderIndex];
  }

  // QR Tokens
  async createQRToken(tokenData: Omit<QRToken, 'id'>): Promise<QRToken> {
    const token: QRToken = {
      id: uuidv4(),
      ...tokenData,
    };
    this.data.qrTokens.push(token);
    this.saveData();
    return token;
  }

  async getQRToken(token: string): Promise<QRToken | null> {
    const qrToken = this.data.qrTokens.find(t => t.token === token);
    if (!qrToken) return null;
    
    // Check if token is expired
    if (isAfter(new Date(), new Date(qrToken.expires_at))) {
      return null;
    }
    
    return qrToken;
  }

  async redeemQRToken(token: string): Promise<QRToken | null> {
    const qrToken = await this.getQRToken(token);
    if (!qrToken || qrToken.redeemed) {
      return null;
    }
    
    // Mark as redeemed
    const tokenIndex = this.data.qrTokens.findIndex(t => t.token === token);
    this.data.qrTokens[tokenIndex] = {
      ...qrToken,
      redeemed: true,
      redeemed_at: new Date().toISOString(),
    };
    
    this.saveData();
    return this.data.qrTokens[tokenIndex];
  }

  async cleanupExpiredTokens(): Promise<void> {
    const now = new Date();
    this.data.qrTokens = this.data.qrTokens.filter(token => 
      isAfter(new Date(token.expires_at), now)
    );
    this.saveData();
  }

  // Locations
  async getLocations(): Promise<Location[]> {
    return this.data.locations.filter(location => location.active);
  }

  async getLocationById(id: string): Promise<Location | null> {
    return this.data.locations.find(location => location.id === id) || null;
  }

  // Analytics
  async getAnalytics(period: Analytics['period']): Promise<Analytics> {
    const now = new Date();
    let startDate: Date;

    switch (period) {
      case 'day':
        startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        break;
      case 'week':
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case 'month':
        startDate = new Date(now.getFullYear(), now.getMonth(), 1);
        break;
      case 'year':
        startDate = new Date(now.getFullYear(), 0, 1);
        break;
    }

    const ordersInPeriod = this.data.orders.filter(order => 
      new Date(order.created_at) >= startDate && order.status === 'completed'
    );

    const revenue = ordersInPeriod.reduce((sum, order) => sum + order.amount, 0);
    const washRedemptions = this.data.qrTokens.filter(token => 
      token.redeemed && token.redeemed_at && new Date(token.redeemed_at) >= startDate
    ).length;

    // Calculate popular programs
    const programCounts = new Map<string, { name: string; count: number }>();
    this.data.qrTokens
      .filter(token => token.redeemed && token.redeemed_at && new Date(token.redeemed_at) >= startDate)
      .forEach(token => {
        const program = this.data.washPrograms.find(p => p.id === token.wash_program_id);
        if (program) {
          const current = programCounts.get(program.id) || { name: program.name, count: 0 };
          programCounts.set(program.id, { name: current.name, count: current.count + 1 });
        }
      });

    const popular_programs = Array.from(programCounts.entries())
      .map(([program_id, data]) => ({
        program_id,
        program_name: data.name,
        count: data.count,
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    return {
      period,
      revenue,
      orders_count: ordersInPeriod.length,
      new_customers: this.data.users.filter(user => 
        new Date(user.created_at) >= startDate
      ).length,
      wash_redemptions: washRedemptions,
      popular_programs,
      subscription_metrics: {
        active: this.data.users.filter(user => user.subscriptionStatus === 'active').length,
        churned: this.data.users.filter(user => user.subscriptionStatus === 'cancelled').length,
        new: this.data.users.filter(user => 
          user.subscriptionStatus === 'active' && new Date(user.created_at) >= startDate
        ).length,
      },
    };
  }

  // Seed demo data
  async seedDemoData(): Promise<void> {
    // Only seed if no data exists
    if (this.data.users.length > 0) {
      return;
    }

    // Seed locations
    this.data.locations = [
      {
        id: 'loc-1',
        name: 'Suds City Auto - Downtown',
        address: '123 Main Street',
        city: 'Los Angeles',
        state: 'CA',
        zip: '90012',
        phone: '(213) 555-0100',
        hours: {
          monday: '6:00 AM - 10:00 PM',
          tuesday: '6:00 AM - 10:00 PM',
          wednesday: '6:00 AM - 10:00 PM',
          thursday: '6:00 AM - 10:00 PM',
          friday: '6:00 AM - 11:00 PM',
          saturday: '7:00 AM - 11:00 PM',
          sunday: '7:00 AM - 9:00 PM',
        },
        active: true,
      },
      {
        id: 'loc-2',
        name: 'Suds City Auto - Beverly Hills',
        address: '456 Rodeo Drive',
        city: 'Beverly Hills',
        state: 'CA',
        zip: '90210',
        phone: '(310) 555-0200',
        hours: {
          monday: '7:00 AM - 9:00 PM',
          tuesday: '7:00 AM - 9:00 PM',
          wednesday: '7:00 AM - 9:00 PM',
          thursday: '7:00 AM - 9:00 PM',
          friday: '7:00 AM - 10:00 PM',
          saturday: '8:00 AM - 10:00 PM',
          sunday: '8:00 AM - 8:00 PM',
        },
        active: true,
      },
      {
        id: 'loc-3',
        name: 'Suds City Auto - Santa Monica',
        address: '789 Ocean Avenue',
        city: 'Santa Monica',
        state: 'CA',
        zip: '90401',
        phone: '(310) 555-0300',
        hours: {
          monday: '6:00 AM - 10:00 PM',
          tuesday: '6:00 AM - 10:00 PM',
          wednesday: '6:00 AM - 10:00 PM',
          thursday: '6:00 AM - 10:00 PM',
          friday: '6:00 AM - 11:00 PM',
          saturday: '7:00 AM - 11:00 PM',
          sunday: '7:00 AM - 9:00 PM',
        },
        active: true,
      },
    ];

    // Seed wash programs
    this.data.washPrograms = [
      {
        id: 'wash-basic',
        name: 'Basic Wash',
        description: 'Essential exterior wash with soap, rinse, and basic dry',
        price: 8,
        duration_minutes: 3,
        features: ['Exterior wash', 'Soap & rinse', 'Basic dry'],
        active: true,
      },
      {
        id: 'wash-deluxe',
        name: 'Deluxe Wash',
        description: 'Premium wash with pre-soak, wheel cleaning, and spot-free rinse',
        price: 12,
        duration_minutes: 5,
        features: ['Pre-soak treatment', 'Wheel & rim cleaning', 'Spot-free rinse', 'Premium dry'],
        active: true,
      },
      {
        id: 'wash-premium',
        name: 'Premium Wash',
        description: 'Ultimate wash experience with wax, undercarriage, and tire shine',
        price: 16,
        duration_minutes: 8,
        features: [
          'Pre-soak treatment',
          'Wheel & rim cleaning',
          'Undercarriage wash',
          'Protective wax coating',
          'Tire shine',
          'Spot-free rinse',
          'Premium dry',
        ],
        active: true,
      },
    ];

    // Seed credit packs
    this.data.creditPacks = [
      {
        id: 'pack-3',
        name: '3-Pack',
        credits: 3,
        price: 21,
        savings: 0,
        popular: false,
      },
      {
        id: 'pack-5',
        name: '5-Pack',
        credits: 5,
        price: 30,
        savings: 5,
        popular: true,
      },
      {
        id: 'pack-7',
        name: '7-Pack',
        credits: 7,
        price: 38,
        savings: 11,
        popular: false,
      },
    ];

    // Seed subscription plans
    this.data.subscriptionPlans = [
      {
        id: 'sub-individual',
        name: 'Individual Plan',
        description: '5 washes per month for one car',
        price: 25,
        credits_per_month: 5,
        max_cars: 1,
        popular: true,
      },
      {
        id: 'sub-family',
        name: 'Family Plan',
        description: '10 washes per month for up to 4 cars',
        price: 45,
        credits_per_month: 10,
        max_cars: 4,
        popular: false,
      },
    ];

    // Create a demo user
    const demoUser = await this.createUser({
      email: 'demo@sudscity.com',
      name: 'Demo Customer',
      phone: '(555) 123-4567',
      credits: 5,
    });

    // Create some demo orders
    await this.createOrder({
      user_id: demoUser.id,
      type: 'credit_pack',
      item_id: 'pack-5',
      amount: 30,
      status: 'completed',
      completed_at: new Date().toISOString(),
    });

    this.saveData();
    console.log('✅ Demo data seeded successfully');
  }
} 