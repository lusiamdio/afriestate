import React, { useEffect, useRef, useState } from 'react';
import type { Stripe, StripeCardElement } from '@stripe/stripe-js';
import {
  getPaymentsClientConfig,
  getStripeJsInstance,
  type PaymentsClientConfig,
} from '../../lib/stripeClient';

export interface StripeCardHandle {
  stripe: Stripe;
  cardElement: StripeCardElement;
  mode: PaymentsClientConfig['stripeMode'];
}

interface StripeCardInputProps {
  onStatusChange: (status: {
    loading: boolean;
    elementsReady: boolean;
    stripeConfigured: boolean;
    mode: PaymentsClientConfig['stripeMode'];
    complete: boolean;
    error: string | null;
    handle: StripeCardHandle | null;
  }) => void;
}

export const StripeCardInput: React.FC<StripeCardInputProps> = ({ onStatusChange }) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const cardElementRef = useRef<StripeCardElement | null>(null);
  const callbackRef = useRef(onStatusChange);
  callbackRef.current = onStatusChange;

  const [uiState, setUiState] = useState<{
    loading: boolean;
    elementsReady: boolean;
    stripeConfigured: boolean;
    mode: PaymentsClientConfig['stripeMode'];
    error: string | null;
  }>({
    loading: true,
    elementsReady: false,
    stripeConfigured: false,
    mode: 'unconfigured',
    error: null,
  });

  useEffect(() => {
    let cancelled = false;

    async function init() {
      const config = await getPaymentsClientConfig();
      if (cancelled) return;

      if (!config.stripeElementsReady || !config.publishableKey) {
        const next = {
          loading: false,
          elementsReady: false,
          stripeConfigured: config.stripeConfigured,
          mode: config.stripeMode,
          error: null,
        };
        setUiState(next);
        callbackRef.current({
          ...next,
          complete: false,
          handle: null,
        });
        return;
      }

      const stripe = await getStripeJsInstance(config.publishableKey);
      if (cancelled) return;

      if (!stripe || !mountRef.current) {
        const next = {
          loading: false,
          elementsReady: false,
          stripeConfigured: config.stripeConfigured,
          mode: config.stripeMode,
          error: 'Unable to load Stripe Checkout iframe.',
        };
        setUiState(next);
        callbackRef.current({
          ...next,
          complete: false,
          handle: null,
        });
        return;
      }

      const isDark =
        typeof document !== 'undefined' && document.documentElement.classList.contains('dark');
      const elements = stripe.elements();
      const cardElement = elements.create('card', {
        hidePostalCode: true,
        style: {
          base: {
            color: isDark ? '#F8FAFC' : '#151515',
            fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
            fontSize: '13px',
            fontSmoothing: 'antialiased',
            '::placeholder': {
              color: isDark ? '#94A3B8' : '#64748B',
            },
          },
          invalid: {
            color: '#E11D48',
            iconColor: '#E11D48',
          },
        },
      });

      cardElement.mount(mountRef.current);
      cardElementRef.current = cardElement;

      const handle: StripeCardHandle = {
        stripe,
        cardElement,
        mode: config.stripeMode,
      };

      const readyState = {
        loading: false,
        elementsReady: true,
        stripeConfigured: true,
        mode: config.stripeMode,
        error: null,
      };
      setUiState(readyState);
      callbackRef.current({
        ...readyState,
        complete: false,
        handle,
      });

      cardElement.on('change', (ev) => {
        if (cancelled) return;
        const msg = ev.error?.message || null;
        setUiState((prev) => ({ ...prev, error: msg }));
        callbackRef.current({
          ...readyState,
          error: msg,
          complete: Boolean(ev.complete),
          handle,
        });
      });
    }

    init();

    return () => {
      cancelled = true;
      if (cardElementRef.current) {
        try {
          cardElementRef.current.destroy();
        } catch {
          // ignore cleanup failures
        }
        cardElementRef.current = null;
      }
    };
  }, []);

  if (!uiState.loading && !uiState.elementsReady) {
    return null;
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
          Encrypted Stripe Card Entry (PCI-DSS Hosted Frame)
        </span>
        <span className="px-2 py-0.5 rounded bg-[#635BFF] text-white text-[10px] font-bold tracking-wider uppercase">
          STRIPE {uiState.mode === 'live' ? 'LIVE' : 'TEST'}
        </span>
      </div>

      <div className="w-full px-3 py-2.5 rounded-lg bg-white dark:bg-slate-900 border border-[#E4E1D9] dark:border-slate-700 min-h-[40px]">
        {uiState.loading && (
          <p className="text-[11px] text-slate-400 font-mono">Connecting secure Stripe card frame...</p>
        )}
        <div ref={mountRef} className={uiState.loading ? 'hidden' : 'block'} />
      </div>

      {uiState.error && (
        <p className="text-[11px] font-medium text-rose-600 dark:text-rose-400">{uiState.error}</p>
      )}
    </div>
  );
};

export default StripeCardInput;
