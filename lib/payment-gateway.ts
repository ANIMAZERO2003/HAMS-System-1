// Payment Gateway Configuration
// Configure your payment gateway API keys here

export interface PaymentGatewayConfig {
  provider: 'stripe' | 'paypal' | 'razorpay' | 'custom'
  apiKey: string
  apiSecret: string
  webhookSecret?: string
  isTestMode: boolean
  supportedCurrencies: string[]
  supportedPaymentMethods: string[]
}

export interface PaymentGatewayResponse {
  success: boolean
  transactionId?: string
  authorizationCode?: string
  error?: string
  rawResponse?: any
}

// Get payment gateway configuration from environment variables
export function getPaymentGatewayConfig(): PaymentGatewayConfig {
  const provider = process.env.PAYMENT_GATEWAY_PROVIDER || 'custom'
  
  return {
    provider: provider as PaymentGatewayConfig['provider'],
    apiKey: process.env.PAYMENT_GATEWAY_API_KEY || '',
    apiSecret: process.env.PAYMENT_GATEWAY_API_SECRET || '',
    webhookSecret: process.env.PAYMENT_GATEWAY_WEBHOOK_SECRET,
    isTestMode: process.env.PAYMENT_GATEWAY_TEST_MODE === 'true',
    supportedCurrencies: (process.env.PAYMENT_GATEWAY_CURRENCIES || 'LKR,USD,EUR').split(','),
    supportedPaymentMethods: (process.env.PAYMENT_GATEWAY_METHODS || 'card,bank_transfer,digital_wallet').split(',')
  }
}

// Validate payment gateway configuration
export function validatePaymentGatewayConfig(config: PaymentGatewayConfig): { valid: boolean; errors: string[] } {
  const errors: string[] = []

  if (!config.apiKey && config.provider !== 'custom') {
    errors.push('API key is required')
  }

  if (!config.apiSecret && config.provider !== 'custom') {
    errors.push('API secret is required')
  }

  if (config.provider === 'stripe' && !config.apiKey.startsWith('sk_')) {
    errors.push('Stripe API key should start with "sk_"')
  }

  return {
    valid: errors.length === 0,
    errors
  }
}

// Payment gateway connection status
export interface GatewayStatus {
  connected: boolean
  provider: string
  testMode: boolean
  lastChecked: Date
  error?: string
}

// Check payment gateway connectivity
export async function checkGatewayConnection(): Promise<GatewayStatus> {
  const config = getPaymentGatewayConfig()
  
  if (config.provider === 'custom') {
    return {
      connected: true,
      provider: 'custom',
      testMode: config.isTestMode,
      lastChecked: new Date()
    }
  }

  try {
    // For real implementation, you would make a test API call here
    // For example, with Stripe: const stripe = new Stripe(config.apiKey); await stripe.balance.retrieve();
    
    return {
      connected: true,
      provider: config.provider,
      testMode: config.isTestMode,
      lastChecked: new Date()
    }
  } catch (error: any) {
    return {
      connected: false,
      provider: config.provider,
      testMode: config.isTestMode,
      lastChecked: new Date(),
      error: error.message
    }
  }
}
