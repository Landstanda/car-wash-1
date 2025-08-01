import { 
  ApiResponse,
  User,
  WashProgram,
  CreditPack,
  SubscriptionPlan,
  Location,
  LoginRequest,
  RegisterRequest,
  Order
} from '@travel-clean/shared'

const API_BASE = '/api'

async function fetchApi<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${endpoint}`, {
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
    ...options,
  })

  if (!response.ok) {
    throw new Error(`API Error: ${response.status}`)
  }

  const result: ApiResponse<T> = await response.json()
  
  if (!result.success) {
    throw new Error(result.error || 'API request failed')
  }

  return result.data!
}

export const api = {
  // Auth
  login: (data: LoginRequest) => 
    fetchApi<{ user: User; token: string }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  register: (data: RegisterRequest) =>
    fetchApi<{ user: User; token: string }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  getCurrentUser: () =>
    fetchApi<{ user: User }>('/auth/me'),

  // Wash programs
  getWashPrograms: () =>
    fetchApi<WashProgram[]>('/wash-programs'),

  // Credit packs
  getCreditPacks: () =>
    fetchApi<CreditPack[]>('/credit-packs'),

  // Subscriptions
  getSubscriptionPlans: () =>
    fetchApi<SubscriptionPlan[]>('/subscriptions'),

  // Locations
  getLocations: () =>
    fetchApi<Location[]>('/locations'),

  // Orders
  getUserOrders: () =>
    fetchApi<Order[]>('/orders'),

  // QR
  generateQRToken: (data: { wash_program_id: string; location_id?: string }) =>
    fetchApi<{
      token: string;
      qr_code_url: string;
      wash_program: WashProgram;
      expires_at: string;
      order_id: string;
    }>('/qr/token', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  // Stripe
  createCheckoutSession: (data: {
    type: 'credit_pack' | 'subscription';
    item_id: string;
    success_url: string;
    cancel_url: string;
  }) =>
    fetchApi<{ session_id: string; session_url: string }>('/stripe/checkout', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  processPayment: (data: {
    session_id: string;
    type: 'credit_pack' | 'subscription';
    item_id: string;
  }) =>
    fetchApi<{ success: boolean; message: string }>('/stripe/webhook', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
} 