export const ALLOWED_OPENROUTER_MODELS = new Set([
  'google/gemini-2.5-flash',
  'google/gemini-2.5-pro',
  'openai/gpt-4o-mini',
  'openai/gpt-4o',
  'anthropic/claude-3.5-sonnet',
  'meta-llama/llama-3.3-70b-instruct',
  'openrouter/free',
]);

export const ALLOWED_ALTERNATIVE_AI_MODELS = new Set([
  'gpt-4o-mini',
  'gpt-4o',
  'gpt-6-luna',
  'o3-mini',
  'deepseek-chat',
]);

export const ALLOWED_OPENAI_MODELS = new Set([
  'gpt-4o-mini',
  'gpt-4o',
  'gpt-4.1-mini',
  'gpt-4.1',
  'o3-mini',
  'o4-mini',
  'gpt-6-luna',
]);

export const ALLOWED_VIDEO_MODELS = new Set([
  'veo-3.1-fast-generate-preview',
  'veo-3.1-generate-preview',
  'veo-2.0-generate-001',
]);

export function mapOpenRouterModel(
  modelName?: string,
  provider: 'openrouter' | 'alternative' = 'openrouter',
  envDefaultModel?: string
): string {
  const requested = String(modelName || '').trim();
  if (provider === 'openrouter' && ALLOWED_OPENROUTER_MODELS.has(requested)) {
    return requested;
  }
  if (provider === 'alternative' && ALLOWED_ALTERNATIVE_AI_MODELS.has(requested)) {
    return requested;
  }
  const envDefault = String(envDefaultModel || '').trim();
  if (
    envDefault &&
    (provider === 'openrouter'
      ? ALLOWED_OPENROUTER_MODELS.has(envDefault)
      : ALLOWED_ALTERNATIVE_AI_MODELS.has(envDefault))
  ) {
    return envDefault;
  }
  const lower = requested.toLowerCase();
  if (provider === 'openrouter') {
    if (lower.includes('argon') || lower.includes('pro') || lower.includes('carbon')) {
      return 'google/gemini-2.5-pro';
    }
    return 'google/gemini-2.5-flash';
  }
  if (lower.includes('argon') || lower.includes('pro') || lower.includes('carbon')) {
    return 'gpt-4o';
  }
  return 'gpt-4o-mini';
}

export function mapOpenAiModel(modelName?: string, envDefaultModel?: string): string {
  const requested = String(modelName || '').trim();
  if (ALLOWED_OPENAI_MODELS.has(requested)) {
    return requested;
  }
  const envDefault = String(envDefaultModel || '').trim();
  if (envDefault && ALLOWED_OPENAI_MODELS.has(envDefault)) {
    return envDefault;
  }
  const lower = requested.toLowerCase();
  if (lower.includes('argon') || lower.includes('pro') || lower.includes('carbon')) {
    return 'gpt-4o';
  }
  return 'gpt-4o-mini';
}

export function mapVideoModel(modelName?: string): string {
  const requested = String(modelName || '').trim();
  if (ALLOWED_VIDEO_MODELS.has(requested)) {
    return requested;
  }
  return 'veo-3.1-fast-generate-preview';
}

export function isVerifiedSuperAdminProfile(
  profile: { role?: string; status?: string } | null,
  appMetadataRole?: unknown
): boolean {
  if (profile) {
    const normalizedStatus = String(profile.status || '').toLowerCase();
    if (normalizedStatus === 'suspended' || normalizedStatus === 'restricted') {
      return false;
    }
    return String(profile.role || '').toLowerCase() === 'super_admin';
  }
  return String(appMetadataRole || '').toLowerCase() === 'super_admin';
}

export const STAY_ROOM_RATE_CATALOG: Record<
  string,
  Record<string, { nightlyZar: number; monthlyZar: number }>
> = {
  'deluxe-ocean-suite': {
    flexible: { nightlyZar: 2450, monthlyZar: 48500 },
    'non-refundable': { nightlyZar: 2180, monthlyZar: 43200 },
    'breakfast included': { nightlyZar: 2850, monthlyZar: 54900 },
    'long-term corporate monthly': { nightlyZar: 1790, monthlyZar: 44500 },
  },
  'executive-courtyard-suite': {
    flexible: { nightlyZar: 3450, monthlyZar: 62000 },
    'non-refundable': { nightlyZar: 3070, monthlyZar: 55800 },
    'breakfast included': { nightlyZar: 3890, monthlyZar: 68500 },
    'long-term corporate monthly': { nightlyZar: 2290, monthlyZar: 56000 },
  },
  'presidential-atlantic-villa': {
    flexible: { nightlyZar: 6850, monthlyZar: 118000 },
    'non-refundable': { nightlyZar: 6090, monthlyZar: 105000 },
    'breakfast included': { nightlyZar: 7450, monthlyZar: 126000 },
    'long-term corporate monthly': { nightlyZar: 4950, monthlyZar: 109000 },
  },
};

export function computeAuthoritativeStayTotals(params: {
  roomId: string;
  ratePlanName: string;
  termMode: 'short-term' | 'long-term';
  nights: number;
  months: number;
  payOption: 'now' | 'property';
  fallbackRoomNightlyZar?: number;
}) {
  const cleanRoomId = String(params.roomId || '').trim().toLowerCase();
  const rawPlan = String(params.ratePlanName || 'Flexible')
    .replace(/\s*\(Off-Platform Lease\)\s*/gi, '')
    .trim()
    .toLowerCase();
  const catalogRoom = STAY_ROOM_RATE_CATALOG[cleanRoomId];
  const matchedPlan = catalogRoom?.[rawPlan] || catalogRoom?.flexible;
  const nightlyZar =
    matchedPlan?.nightlyZar ??
    (Number(params.fallbackRoomNightlyZar) > 0
      ? Math.round(Number(params.fallbackRoomNightlyZar))
      : 2450);
  const monthlyZar = matchedPlan?.monthlyZar ?? Math.round(nightlyZar * 20);

  const safeNights = Math.max(1, Math.min(365, Math.round(Number(params.nights) || 1)));
  const safeMonths = Math.max(1, Math.min(60, Math.round(Number(params.months) || 1)));
  const isLongTerm = params.termMode === 'long-term';
  const baseSubtotal = isLongTerm ? monthlyZar * safeMonths : nightlyZar * safeNights;
  const taxes = isLongTerm ? 0 : Math.round(baseSubtotal * 0.15);
  const serviceFee = isLongTerm ? 0 : 250;
  const grandTotal = baseSubtotal + taxes + serviceFee;
  const payToday = isLongTerm
    ? 0
    : params.payOption === 'now'
    ? grandTotal
    : serviceFee + Math.round(taxes * 0.5);
  const payAtProperty = isLongTerm ? grandTotal : Math.max(0, grandTotal - payToday);

  return {
    nights: safeNights,
    months: safeMonths,
    baseSubtotal,
    taxes,
    serviceFee,
    grandTotal,
    payToday,
    payAtProperty,
  };
}

export function rejectRawCardSensitiveFields(params: {
  cardNumber?: unknown;
  cardCvv?: unknown;
}): { ok: boolean; reason?: string } {
  const rawPanDigits =
    typeof params.cardNumber === 'string' ? params.cardNumber.replace(/\D/g, '') : '';
  const hasRawCvv =
    typeof params.cardCvv === 'string' && params.cardCvv.replace(/\D/g, '').length > 0;
  if (rawPanDigits.length > 4 || hasRawCvv) {
    return {
      ok: false,
      reason:
        'Raw card PAN and CVV must never be submitted to this server. Validate card digits in the browser and send only cardLast4, cardBrand, cardExpiry, or a gateway paymentToken.',
    };
  }
  return { ok: true };
}

export function resolveClientBucketIp(req: {
  ip?: string;
  socket?: { remoteAddress?: string };
}): string {
  const candidate = (req.ip || req.socket?.remoteAddress || 'unknown').trim();
  return candidate || 'unknown';
}
