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

export type CanonicalListingStatus = 'Active' | 'Pending Approval' | 'Sold' | 'Draft' | 'Expired';

const VALID_LISTING_STATUSES = new Set<CanonicalListingStatus>([
  'Active',
  'Pending Approval',
  'Sold',
  'Draft',
  'Expired',
]);

export function normalizeListingStatus(status: unknown): CanonicalListingStatus | null {
  const raw = String(status || '').trim();
  if (VALID_LISTING_STATUSES.has(raw as CanonicalListingStatus)) {
    return raw as CanonicalListingStatus;
  }
  const lower = raw.toLowerCase();
  if (lower === 'active') return 'Active';
  if (lower === 'pending' || lower === 'pending approval' || lower === 'pending_review') {
    return 'Pending Approval';
  }
  if (lower === 'sold') return 'Sold';
  if (lower === 'draft') return 'Draft';
  if (lower === 'expired' || lower === 'hidden') return 'Expired';
  return null;
}

export function resolveListingModerationStatus(params: {
  requestedStatus?: unknown;
  existingStatus?: unknown;
  isSuperAdmin: boolean;
  autoModerateListings: boolean;
}): CanonicalListingStatus {
  const requested = normalizeListingStatus(params.requestedStatus);
  const existing = normalizeListingStatus(params.existingStatus);

  if (params.isSuperAdmin) {
    return requested || existing || 'Active';
  }

  if (requested === 'Draft') {
    return 'Draft';
  }

  if (existing === 'Active') {
    if (requested === 'Sold') return 'Sold';
    return 'Active';
  }

  return params.autoModerateListings ? 'Pending Approval' : 'Active';
}

export function formatUpstreamDbErrorMessage(
  rawMessage: unknown,
  fallback = 'Upstream request failed.'
): string {
  const fallbackStr = String(fallback || 'Upstream request failed.').trim();
  let text = typeof rawMessage === 'string' && rawMessage.trim() ? rawMessage.trim() : '';

  if (!text && rawMessage && typeof rawMessage === 'object') {
    const obj = rawMessage as Record<string, unknown>;
    const msg = typeof obj.message === 'string' ? obj.message.trim() : '';
    const err = typeof obj.error === 'string' ? obj.error.trim() : '';
    const details = typeof obj.details === 'string' ? obj.details.trim() : '';
    const hint = typeof obj.hint === 'string' ? obj.hint.trim() : '';
    text = [msg || err, details !== msg ? details : '', hint !== msg && hint !== details ? hint : '']
      .filter(Boolean)
      .join(' — ');
  } else if (text.startsWith('{') && text.endsWith('}')) {
    try {
      const parsed = JSON.parse(text) as Record<string, unknown>;
      const msg = typeof parsed.message === 'string' ? parsed.message.trim() : '';
      const err = typeof parsed.error === 'string' ? parsed.error.trim() : '';
      const details = typeof parsed.details === 'string' ? parsed.details.trim() : '';
      const hint = typeof parsed.hint === 'string' ? parsed.hint.trim() : '';
      const composed = [msg || err, details !== msg ? details : '', hint !== msg && hint !== details ? hint : '']
        .filter(Boolean)
        .join(' — ');
      if (composed) {
        text = composed;
      }
    } catch {
      // Keep original text if JSON parsing fails
    }
  }

  const finalText = text || fallbackStr;
  return finalText
    .replace(/([?&](?:apikey|api_key|key|token|subscription-key)=)[^&\s]+/gi, '$1[REDACTED]')
    .replace(/\b(Bearer\s+)[A-Za-z0-9._-]+/gi, '$1[REDACTED]')
    .slice(0, 320);
}

export function evaluatePublishingPermission(params: {
  isSuperAdmin: boolean;
  profile?: {
    role?: string;
    status?: string;
    can_publish?: boolean;
    kyc_status?: string;
    is_verified?: boolean;
  } | null;
  roleControl?: {
    canPublishListings?: boolean;
    requiresKycApproval?: boolean;
  } | null;
  userOverride?: {
    status?: string;
    canPublish?: boolean;
    kycStatus?: string;
  } | null;
  countryConfig?: {
    name?: string;
    enabled?: boolean;
  } | null;
  requireKycToPublish?: boolean;
}): { allowed: boolean; reason?: string } {
  if (params.isSuperAdmin) {
    return { allowed: true };
  }

  const effectiveStanding = String(params.userOverride?.status || params.profile?.status || 'Active').toLowerCase();
  if (effectiveStanding === 'suspended' || effectiveStanding === 'restricted') {
    return {
      allowed: false,
      reason: 'Your account publishing access is restricted or suspended by Platform Administration.',
    };
  }

  if (params.userOverride?.canPublish === false || params.profile?.can_publish === false) {
    return {
      allowed: false,
      reason: 'Your account publishing privileges are currently paused by Platform Administration.',
    };
  }

  if (params.roleControl && params.roleControl.canPublishListings === false) {
    return {
      allowed: false,
      reason: 'Your current account role is not permitted to publish new listings.',
    };
  }

  if (params.countryConfig && params.countryConfig.enabled === false) {
    return {
      allowed: false,
      reason: `${params.countryConfig.name || 'Selected'} market publishing is currently paused by Platform Administration.`,
    };
  }

  const needsKyc = Boolean(params.requireKycToPublish || params.roleControl?.requiresKycApproval);
  if (needsKyc) {
    const kycApproved =
      String(params.userOverride?.kycStatus || params.profile?.kyc_status || '').toLowerCase() === 'approved' ||
      Boolean(params.profile?.is_verified);
    if (!kycApproved) {
      return {
        allowed: false,
        reason: 'KYC approval is required by platform governance before publishing listings.',
      };
    }
  }

  return { allowed: true };
}

