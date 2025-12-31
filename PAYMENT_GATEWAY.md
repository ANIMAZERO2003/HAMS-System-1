# Payment Gateway Integration

This document describes the payment gateway integration for the HAMS Agricultural System.

## Configuration

### Environment Variables

Copy `.env.example` to `.env` and configure the following variables:

| Variable | Description | Required |
|----------|-------------|----------|
| `PAYMENT_GATEWAY_PROVIDER` | Payment gateway provider (`stripe`, `paypal`, `razorpay`, `custom`) | Yes |
| `PAYMENT_GATEWAY_API_KEY` | API key from your payment gateway | Yes |
| `PAYMENT_GATEWAY_API_SECRET` | API secret from your payment gateway | Yes |
| `PAYMENT_GATEWAY_WEBHOOK_SECRET` | Webhook secret for verifying payment notifications | No |
| `PAYMENT_GATEWAY_TEST_MODE` | Set to `true` for testing, `false` for live transactions | No |
| `PAYMENT_GATEWAY_CURRENCIES` | Comma-separated list of supported currencies | No |
| `PAYMENT_GATEWAY_METHODS` | Comma-separated list of supported payment methods | No |

### Supported Providers

#### Stripe

1. Create a Stripe account at https://stripe.com
2. Get your API keys from the Stripe Dashboard
3. Set `PAYMENT_GATEWAY_PROVIDER=stripe`
4. Add your API keys to `.env`

```env
PAYMENT_GATEWAY_PROVIDER=stripe
PAYMENT_GATEWAY_API_KEY=sk_test_xxx
PAYMENT_GATEWAY_API_SECRET=sk_test_xxx
PAYMENT_GATEWAY_WEBHOOK_SECRET=whsec_xxx
```

#### PayPal

1. Create a PayPal Developer account at https://developer.paypal.com
2. Create a sandbox app to get API credentials
3. Set `PAYMENT_GATEWAY_PROVIDER=paypal`
4. Add your API keys to `.env`

```env
PAYMENT_GATEWAY_PROVIDER=paypal
PAYMENT_GATEWAY_API_KEY=xxx
PAYMENT_GATEWAY_API_SECRET=xxx
```

#### Razorpay

1. Create a Razorpay account at https://razorpay.com
2. Get your API keys from the Razorpay Dashboard
3. Set `PAYMENT_GATEWAY_PROVIDER=razorpay`
4. Add your API keys to `.env`

```env
PAYMENT_GATEWAY_PROVIDER=razorpay
PAYMENT_GATEWAY_API_KEY=xxx
PAYMENT_GATEWAY_API_SECRET=xxx
```

#### Custom Gateway

For custom payment gateways, set `PAYMENT_GATEWAY_PROVIDER=custom` and provide your API keys. The system will use a simulated payment processor for testing.

## File Structure

```
lib/
├── payment-gateway.ts     # Configuration and utilities for payment gateway
├── payment-processor.ts   # Payment processing logic for different providers
└── database.ts            # Database connection

app/api/marketplace/payment/
└── route.ts               # Payment API endpoint
```

## API Reference

### Payment Request

**Endpoint:** `POST /api/marketplace/payment`

**Request Body:**

```typescript
{
  customerId: string
  customerName: string
  customerEmail?: string
  customerPhone: string
  paymentMethod: 'card' | 'bank_transfer' | 'digital_wallet' | 'cash_on_delivery'
  cardDetails?: {
    cardNumber: string
    cardholderName: string
    expiryMonth: number
    expiryYear: number
    cvv: string
    cardType: 'visa' | 'mastercard' | 'amex' | 'discover'
  }
  billingAddress?: string
  deliveryAddress?: string
  saveCard?: boolean
}
```

**Response:**

```typescript
{
  success: boolean
  message: string
  data: {
    paymentId: string
    orderNumber: string
    transactionId: string
    totalAmount: number
    commission: number
    netAmount: number
    deliveryCharge: number
    salesRecords: any[]
    notificationsSent: number
  }
}
```

### Get Payment History

**Endpoint:** `GET /api/marketplace/payment?customerId=xxx`

**Response:**

```typescript
{
  success: boolean
  data: PaymentTransaction[]
}
```

## Payment Processing Flow

1. Customer selects payment method and enters payment details
2. Frontend sends payment request to `/api/marketplace/payment`
3. Server validates the request and retrieves cart items
4. Server calls payment gateway API (Stripe/PayPal/Razorpay)
5. Payment gateway processes the payment
6. Server creates sales records for each farmer
7. Server sends notifications to farmers
8. Server logs the payment transaction
9. Server clears the customer's cart
10. Server returns the result to the frontend

## Security Considerations

1. **Never expose API secrets in client-side code**
2. **Use HTTPS for all payment requests**
3. **Validate webhook signatures** from payment gateways
4. **Store card tokens, not card numbers**
5. **Implement proper error handling** to avoid information leakage

## Testing

### Test Mode

Set `PAYMENT_GATEWAY_TEST_MODE=true` to use the payment gateway's test/sandbox environment.

### Test Cards

For Stripe test mode, use these test card numbers:

| Card Type | Test Number |
|-----------|-------------|
| Visa | 4242 4242 4242 4242 |
| Mastercard | 5555 5555 5555 4444 |
| American Express | 3782 8224 6310 0005 |

Use any future expiry date and any 3-digit CVV.

## Error Handling

The payment gateway returns standardized error responses:

```typescript
{
  success: false
  error: string
  details?: string
}
```

Common error codes:
- `INVALID_CARD_NUMBER`: Card number validation failed
- `INVALID_EXPIRY_DATE`: Expiry date is invalid or expired
- `INVALID_CVV`: CVV validation failed
- `PAYMENT_DECLINED`: Payment was declined by the bank
- `INSUFFICIENT_FUNDS`: Card has insufficient funds
- `GATEWAY_ERROR`: Payment gateway returned an error

## Refunds

To implement refunds, call the refund endpoint:

**Endpoint:** `POST /api/marketplace/payment/refund`

**Request Body:**

```typescript
{
  paymentTransactionId: string
  amount?: number  // Optional: partial refund amount
  reason?: string
}
```

## Monitoring

### Logging

All payment transactions are logged to the `payment_transactions` table. Monitor this table for:
- Failed payment attempts
- Unusual transaction patterns
- High-value transactions

### Alerts

Set up alerts for:
- Payment failures exceeding threshold
- Suspicious transaction patterns
- Webhook delivery failures
