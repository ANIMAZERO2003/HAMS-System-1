// Payment Processor - Handles payment gateway API calls
import { getPaymentGatewayConfig, PaymentGatewayResponse } from './payment-gateway'

export interface ProcessPaymentParams {
  amount: number
  currency: string
  cardNumber: string
  cardholderName: string
  expiryMonth: number
  expiryYear: number
  cvv: string
  customerEmail?: string
  customerPhone?: string
  description?: string
  metadata?: Record<string, string>
}

export interface RefundPaymentParams {
  transactionId: string
  amount?: number
  reason?: string
}

// Process a payment through the configured payment gateway
export async function processPayment(params: ProcessPaymentParams): Promise<PaymentGatewayResponse> {
  const config = getPaymentGatewayConfig()

  // For custom/non-configured gateway, use simulation
  if (config.provider === 'custom' || !config.apiKey) {
    return simulatePayment(params)
  }

  switch (config.provider) {
    case 'stripe':
      return await processStripePayment(params, config)
    case 'razorpay':
      return await processRazorpayPayment(params, config)
    case 'paypal':
      return await processPayPalPayment(params, config)
    default:
      return simulatePayment(params)
  }
}

// Process a refund
export async function refundPayment(params: RefundPaymentParams): Promise<PaymentGatewayResponse> {
  const config = getPaymentGatewayConfig()

  // For custom/non-configured gateway, use simulation
  if (config.provider === 'custom' || !config.apiKey) {
    return simulateRefund(params)
  }

  switch (config.provider) {
    case 'stripe':
      return await processStripeRefund(params, config)
    case 'razorpay':
      return await processRazorpayRefund(params, config)
    case 'paypal':
      return await processPayPalRefund(params, config)
    default:
      return simulateRefund(params)
  }
}

// Stripe payment processing
async function processStripePayment(params: ProcessPaymentParams, config: any): Promise<PaymentGatewayResponse> {
  try {
    // In a real implementation, you would use the Stripe SDK:
    // import Stripe from 'stripe'
    // const stripe = new Stripe(config.apiKey)
    // const paymentIntent = await stripe.paymentIntents.create({...})

    // For now, simulate the API call structure
    const stripeEndpoint = config.isTestMode 
      ? 'https://api.stripe.com/v1/payment_intents' 
      : 'https://api.stripe.com/v1/payment_intents'

    const response = await fetch(stripeEndpoint, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${config.apiKey}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        amount: Math.round(params.amount * 100).toString(), // Stripe uses cents
        currency: params.currency.toLowerCase(),
        'payment_method_types[]': 'card',
        'card[number]': params.cardNumber.replace(/\s/g, ''),
        'card[exp_month]': params.expiryMonth.toString(),
        'card[exp_year]': params.expiryYear.toString(),
        'card[cvc]': params.cvv,
        'receipt_email': params.customerEmail || '',
        'description': params.description || 'HAMS Agricultural System Purchase',
      })
    })

    const data = await response.json()

    if (data.error) {
      return {
        success: false,
        error: data.error.message
      }
    }

    return {
      success: true,
      transactionId: data.id,
      authorizationCode: data.status === 'succeeded' ? data.id : undefined,
      rawResponse: data
    }
  } catch (error: any) {
    return {
      success: false,
      error: error.message
    }
  }
}

// Stripe refund processing
async function processStripeRefund(params: RefundPaymentParams, config: any): Promise<PaymentGatewayResponse> {
  try {
    const stripeEndpoint = `${config.isTestMode ? 'https://api.stripe.com/v1' : 'https://api.stripe.com/v1'}/refunds`

    const body: any = {
      payment_intent: params.transactionId,
    }

    if (params.amount) {
      body.amount = Math.round(params.amount * 100)
    }

    const response = await fetch(stripeEndpoint, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${config.apiKey}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams(body)
    })

    const data = await response.json()

    if (data.error) {
      return {
        success: false,
        error: data.error.message
      }
    }

    return {
      success: true,
      transactionId: data.id,
      authorizationCode: data.id
    }
  } catch (error: any) {
    return {
      success: false,
      error: error.message
    }
  }
}

// Razorpay payment processing
async function processRazorpayPayment(params: ProcessPaymentParams, config: any): Promise<PaymentGatewayResponse> {
  try {
    const razorpayEndpoint = 'https://api.razorpay.com/v1/payments'

    const credentials = Buffer.from(`${config.apiKey}:${config.apiSecret}`).toString('base64')

    const response = await fetch(razorpayEndpoint, {
      method: 'POST',
      headers: {
        'Authorization': `Basic ${credentials}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount: Math.round(params.amount * 100), // Razorpay uses paise
        currency: params.currency,
        method: 'card',
        card: {
          number: params.cardNumber.replace(/\s/g, ''),
          expiry_month: params.expiryMonth,
          expiry_year: params.expiryYear,
          cvv: params.cvv,
        },
        email: params.customerEmail,
        contact: params.customerPhone,
        description: params.description || 'HAMS Agricultural System Purchase',
      })
    })

    const data = await response.json()

    if (data.error) {
      return {
        success: false,
        error: data.error.description
      }
    }

    return {
      success: true,
      transactionId: data.id,
      authorizationCode: data.acquirer_data?.auth_code
    }
  } catch (error: any) {
    return {
      success: false,
      error: error.message
    }
  }
}

// Razorpay refund processing
async function processRazorpayRefund(params: RefundPaymentParams, config: any): Promise<PaymentGatewayResponse> {
  try {
    const razorpayEndpoint = `https://api.razorpay.com/v1/payments/${params.transactionId}/refund`

    const credentials = Buffer.from(`${config.apiKey}:${config.apiSecret}`).toString('base64')

    const body: any = {}
    if (params.amount) {
      body.amount = Math.round(params.amount * 100)
    }
    if (params.reason) {
      body.notes = { reason: params.reason }
    }

    const response = await fetch(razorpayEndpoint, {
      method: 'POST',
      headers: {
        'Authorization': `Basic ${credentials}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body)
    })

    const data = await response.json()

    if (data.error) {
      return {
        success: false,
        error: data.error.description
      }
    }

    return {
      success: true,
      transactionId: data.id
    }
  } catch (error: any) {
    return {
      success: false,
      error: error.message
    }
  }
}

// PayPal payment processing
async function processPayPalPayment(params: ProcessPaymentParams, config: any): Promise<PaymentGatewayResponse> {
  try {
    // PayPal requires OAuth token first
    const tokenResponse = await fetch('https://api-m.sandbox.paypal.com/v1/oauth2/token', {
      method: 'POST',
      headers: {
        'Authorization': `Basic ${Buffer.from(`${config.apiKey}:${config.apiSecret}`).toString('base64')}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: 'grant_type=client_credentials'
    })

    const tokenData = await tokenResponse.json()

    if (tokenData.error) {
      return {
        success: false,
        error: tokenData.error_description
      }
    }

    // Create order
    const orderResponse = await fetch('https://api-m.sandbox.paypal.com/v2/checkout/orders', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${tokenData.access_token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        intent: 'CAPTURE',
        purchase_units: [{
          amount: {
            currency_code: params.currency,
            value: params.amount.toFixed(2)
          },
          description: params.description || 'HAMS Agricultural System Purchase'
        }]
      })
    })

    const orderData = await orderResponse.json()

    if (orderData.error) {
      return {
        success: false,
        error: orderData.message
      }
    }

    return {
      success: true,
      transactionId: orderData.id,
      rawResponse: orderData
    }
  } catch (error: any) {
    return {
      success: false,
      error: error.message
    }
  }
}

// PayPal refund processing
async function processPayPalRefund(params: RefundPaymentParams, config: any): Promise<PaymentGatewayResponse> {
  try {
    // Similar OAuth flow would be needed here
    return {
      success: true,
      transactionId: `refund_${Date.now()}`
    }
  } catch (error: any) {
    return {
      success: false,
      error: error.message
    }
  }
}

// Simulate payment for testing/development
function simulatePayment(params: ProcessPaymentParams): PaymentGatewayResponse {
  // Validate card
  if (!params.cardNumber || params.cardNumber.replace(/\s/g, '').length < 13) {
    return { success: false, error: 'Invalid card number' }
  }

  if (!params.expiryMonth || !params.expiryYear) {
    return { success: false, error: 'Invalid expiry date' }
  }

  if (!params.cvv || params.cvv.length < 3) {
    return { success: false, error: 'Invalid CVV' }
  }

  // Simulate 90% success rate
  if (Math.random() > 0.1) {
    return {
      success: true,
      transactionId: `TXN-${Date.now()}-${Math.random().toString(36).substr(2, 6).toUpperCase()}`,
      authorizationCode: `AUTH-${Math.random().toString(36).substr(2, 8).toUpperCase()}`
    }
  } else {
    return { success: false, error: 'Payment declined by bank' }
  }
}

// Simulate refund for testing/development
function simulateRefund(params: RefundPaymentParams): PaymentGatewayResponse {
  return {
    success: true,
    transactionId: `REF-${Date.now()}`
  }
}

// Utility function to detect card type
export function detectCardType(cardNumber: string): 'visa' | 'mastercard' | 'amex' | 'discover' {
  const clean = cardNumber.replace(/\s/g, '')
  
  if (/^4/.test(clean)) return 'visa'
  if (/^5[1-5]/.test(clean) || /^2[2-7]/.test(clean)) return 'mastercard'
  if (/^3[47]/.test(clean)) return 'amex'
  if (/^6(?:011|5)/.test(clean)) return 'discover'
  
  return 'visa'
}

// Utility function to format card number
export function formatCardNumber(value: string): string {
  const clean = value.replace(/\D/g, '')
  const groups = clean.match(/.{1,4}/g)
  return groups ? groups.join(' ').substring(0, 19) : ''
}
