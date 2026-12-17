import { loadStripe, type Stripe, type StripeCardElement } from '@stripe/stripe-js';
import { fetchJsonStrict } from './http';

export interface PaymentsClientConfig {
  ok: boolean;
  stripeConfigured: boolean;
  stripeElementsReady: boolean;
  publishableKey: string | null;
  stripeMode: 'live' | 'test' | 'unconfigured';
  providers: {
    stripe: boolean;
    paystack: boolean;
    flutterwave: boolean;
  };
}

let cachedConfig: PaymentsClientConfig | null = null;
let inflightConfigPromise: Promise<PaymentsClientConfig> | null = null;
const stripeInstanceCache = new Map<string, Promise<Stripe | null>>();

export function resetPaymentsConfigCache() {
  cachedConfig = null;
  inflightConfigPromise = null;
}

export async function getPaymentsClientConfig(forceRefresh = false): Promise<PaymentsClientConfig> {
  if (!forceRefresh && cachedConfig) {
    return cachedConfig;
  }
  if (!forceRefresh && inflightConfigPromise) {
    return inflightConfigPromise;
  }

  const clientEnvPubKey = String(import.meta.env?.VITE_STRIPE_PUBLISHABLE_KEY || '').trim() || null;

  inflightConfigPromise = fetchJsonStrict<PaymentsClientConfig>('/api/payments/config', {
    method: 'GET',
    timeoutMs: 8000,
  })
    .then((cfg) => {
      const mergedPubKey = cfg.publishableKey || clientEnvPubKey;
      const normalized: PaymentsClientConfig = {
        ...cfg,
        publishableKey: mergedPubKey,
        stripeElementsReady: Boolean(cfg.stripeConfigured && mergedPubKey),
      };
      cachedConfig = normalized;
      return normalized;
    })
    .catch(() => {
      const fallbackMode: PaymentsClientConfig['stripeMode'] = clientEnvPubKey
        ? clientEnvPubKey.startsWith('pk_live_')
          ? 'live'
          : 'test'
        : 'unconfigured';
      const fallback: PaymentsClientConfig = {
        ok: false,
        stripeConfigured: Boolean(clientEnvPubKey),
        stripeElementsReady: false,
        publishableKey: clientEnvPubKey,
        stripeMode: fallbackMode,
        providers: { stripe: false, paystack: false, flutterwave: false },
      };
      cachedConfig = fallback;
      return fallback;
    })
    .finally(() => {
      inflightConfigPromise = null;
    });

  return inflightConfigPromise;
}

export function getStripeJsInstance(publishableKey: string): Promise<Stripe | null> {
  const key = publishableKey.trim();
  if (!key) return Promise.resolve(null);
  const existing = stripeInstanceCache.get(key);
  if (existing) return existing;
  const loader = loadStripe(key);
  stripeInstanceCache.set(key, loader);
  return loader;
}

export async function confirmStripeCardCheckout(params: {
  stripe: Stripe;
  cardElement: StripeCardElement;
  bookingCategory: 'flight' | 'short-stay' | 'car-hire';
  itemId: string;
  itemTitle: string;
  amount: number;
  currency: string;
  customerName: string;
  customerEmail: string;
  metadata?: Record<string, unknown>;
}): Promise<{ paymentIntentId: string; status: string }> {
  const intent = await fetchJsonStrict<{
    ok: boolean;
    paymentIntentId: string;
    clientSecret: string;
    amount: number;
    currency: string;
  }>('/api/payments/stripe/create-intent', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    timeoutMs: 25_000,
    body: JSON.stringify({
      bookingCategory: params.bookingCategory,
      itemId: params.itemId,
      itemTitle: params.itemTitle,
      amount: params.amount,
      currency: params.currency,
      customerName: params.customerName,
      customerEmail: params.customerEmail,
      metadata: params.metadata || {},
    }),
  });

  if (!intent.clientSecret) {
    throw new Error('Stripe did not return a client secret for this payment session.');
  }

  const result = await params.stripe.confirmCardPayment(intent.clientSecret, {
    payment_method: {
      card: params.cardElement,
      billing_details: {
        name: params.customerName,
        email: params.customerEmail,
      },
    },
  });

  if (result.error) {
    throw new Error(result.error.message || 'Stripe card authorization was declined.');
  }

  const pi = result.paymentIntent;
  if (!pi || pi.status !== 'succeeded') {
    throw new Error(`Stripe payment ended with status "${pi?.status || 'unknown'}".`);
  }

  return {
    paymentIntentId: pi.id,
    status: pi.status,
  };
}
