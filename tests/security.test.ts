import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ALLOWED_OPENAI_MODELS,
  ALLOWED_OPENROUTER_MODELS,
  ALLOWED_VIDEO_MODELS,
  computeAuthoritativeStayTotals,
  evaluatePublishingPermission,
  formatUpstreamDbErrorMessage,
  isVerifiedSuperAdminProfile,
  mapOpenAiModel,
  mapOpenRouterModel,
  mapVideoModel,
  rejectRawCardSensitiveFields,
  resolveClientBucketIp,
  resolveListingModerationStatus,
} from '../lib/serverSecurityCore.ts';
import { escapeCsvCell, sanitizeSafeUrl } from '../lib/security.ts';

test('mapOpenRouterModel strictly allowlists model IDs and rejects arbitrary slash models', () => {
  assert.equal(mapOpenRouterModel('google/gemini-2.5-pro', 'openrouter'), 'google/gemini-2.5-pro');
  assert.equal(mapOpenRouterModel('anthropic/claude-3.5-sonnet', 'openrouter'), 'anthropic/claude-3.5-sonnet');
  assert.equal(ALLOWED_OPENROUTER_MODELS.has('openrouter/free'), true);
  assert.equal(mapOpenRouterModel('openrouter/free', 'openrouter'), 'openrouter/free');

  const untrusted = mapOpenRouterModel('attacker-org/expensive-private-model', 'openrouter');
  assert.equal(ALLOWED_OPENROUTER_MODELS.has(untrusted), true);
  assert.equal(untrusted, 'google/gemini-2.5-flash');

  const altUntrusted = mapOpenRouterModel('custom/unlisted', 'alternative', '');
  assert.equal(altUntrusted, 'gpt-4o-mini');
});

test('mapOpenAiModel and mapVideoModel enforce strict model allowlists', () => {
  assert.equal(mapOpenAiModel('gpt-4o'), 'gpt-4o');
  const blockedOpenAi = mapOpenAiModel('ft:custom-unlisted-model');
  assert.equal(ALLOWED_OPENAI_MODELS.has(blockedOpenAi), true);
  assert.equal(blockedOpenAi, 'gpt-4o-mini');

  assert.equal(mapVideoModel('veo-3.1-generate-preview'), 'veo-3.1-generate-preview');
  const blockedVideo = mapVideoModel('sora-untrusted-model');
  assert.equal(ALLOWED_VIDEO_MODELS.has(blockedVideo), true);
  assert.equal(blockedVideo, 'veo-3.1-fast-generate-preview');
});

test('isVerifiedSuperAdminProfile rejects demoted, suspended, and restricted DB profiles regardless of stale JWT role', () => {
  assert.equal(isVerifiedSuperAdminProfile({ role: 'agent', status: 'Active' }, 'super_admin'), false);
  assert.equal(isVerifiedSuperAdminProfile({ role: 'super_admin', status: 'Suspended' }, 'super_admin'), false);
  assert.equal(isVerifiedSuperAdminProfile({ role: 'super_admin', status: 'Restricted' }, 'super_admin'), false);
  assert.equal(isVerifiedSuperAdminProfile({ role: 'super_admin', status: 'Active' }, 'agent'), true);
  assert.equal(isVerifiedSuperAdminProfile(null, 'super_admin'), true);
  assert.equal(isVerifiedSuperAdminProfile(null, 'user'), false);
});

test('computeAuthoritativeStayTotals calculates authoritative pricing independent of client input', () => {
  const payNow = computeAuthoritativeStayTotals({
    roomId: 'deluxe-ocean-suite',
    ratePlanName: 'Flexible',
    termMode: 'short-term',
    nights: 3,
    months: 1,
    payOption: 'now',
  });
  assert.equal(payNow.baseSubtotal, 7350);
  assert.equal(payNow.taxes, 1103);
  assert.equal(payNow.serviceFee, 250);
  assert.equal(payNow.grandTotal, 8703);
  assert.equal(payNow.payToday, 8703);
  assert.equal(payNow.payAtProperty, 0);

  const longTerm = computeAuthoritativeStayTotals({
    roomId: 'executive-courtyard-suite',
    ratePlanName: 'Long-Term Corporate Monthly',
    termMode: 'long-term',
    nights: 1,
    months: 6,
    payOption: 'property',
  });
  assert.equal(longTerm.baseSubtotal, 56000 * 6);
  assert.equal(longTerm.payToday, 0);
  assert.equal(longTerm.payAtProperty, 56000 * 6);
});

test('rejectRawCardSensitiveFields rejects full PANs and CVV codes while permitting tokenized last4', () => {
  const fullPan = rejectRawCardSensitiveFields({ cardNumber: '4111111111111111' });
  assert.equal(fullPan.ok, false);

  const cvvSupplied = rejectRawCardSensitiveFields({ cardNumber: '1111', cardCvv: '123' });
  assert.equal(cvvSupplied.ok, false);

  const tokenizedOnly = rejectRawCardSensitiveFields({ cardNumber: '1111', cardCvv: '' });
  assert.equal(tokenizedOnly.ok, true);
});

test('resolveClientBucketIp ignores spoofable headers when Express req.ip is anchored', () => {
  const ip = resolveClientBucketIp({
    ip: '198.51.100.12',
    socket: { remoteAddress: '127.0.0.1' },
  });
  assert.equal(ip, '198.51.100.12');

  const fallback = resolveClientBucketIp({
    socket: { remoteAddress: '10.0.0.8' },
  });
  assert.equal(fallback, '10.0.0.8');
});

test('sanitizeSafeUrl blocks XSS schemes and escapeCsvCell neutralizes spreadsheet formula injection', () => {
  assert.equal(
    sanitizeSafeUrl('javascript:alert(1)', '/images/default.jpg'),
    '/images/default.jpg'
  );
  assert.equal(
    sanitizeSafeUrl('data:text/html,<script>alert(1)</script>', '/images/default.jpg'),
    '/images/default.jpg'
  );
  assert.equal(
    sanitizeSafeUrl('https://afriestate.africa/assets/villa.jpg'),
    'https://afriestate.africa/assets/villa.jpg'
  );

  assert.equal(escapeCsvCell('=CMD("calc")'), '"\'=CMD(""calc"")"');
  assert.equal(escapeCsvCell('+SUM(A1:A2)'), '"\'+SUM(A1:A2)"');
  assert.equal(escapeCsvCell('Cape Town, SA'), '"Cape Town, SA"');
});

test('resolveListingModerationStatus allows Super Admin transitions and guards owner submissions', () => {
  assert.equal(
    resolveListingModerationStatus({
      requestedStatus: 'Pending Approval',
      existingStatus: 'Active',
      isSuperAdmin: true,
      autoModerateListings: true,
    }),
    'Pending Approval'
  );
  assert.equal(
    resolveListingModerationStatus({
      requestedStatus: 'Expired',
      existingStatus: 'Active',
      isSuperAdmin: true,
      autoModerateListings: false,
    }),
    'Expired'
  );
  assert.equal(
    resolveListingModerationStatus({
      requestedStatus: 'Active',
      existingStatus: 'Pending Approval',
      isSuperAdmin: true,
      autoModerateListings: true,
    }),
    'Active'
  );
  assert.equal(
    resolveListingModerationStatus({
      requestedStatus: 'Active',
      existingStatus: null,
      isSuperAdmin: false,
      autoModerateListings: true,
    }),
    'Pending Approval'
  );
  assert.equal(
    resolveListingModerationStatus({
      requestedStatus: 'Pending Approval',
      existingStatus: null,
      isSuperAdmin: false,
      autoModerateListings: false,
    }),
    'Active'
  );
  assert.equal(
    resolveListingModerationStatus({
      requestedStatus: 'Draft',
      existingStatus: null,
      isSuperAdmin: false,
      autoModerateListings: true,
    }),
    'Draft'
  );
  assert.equal(
    resolveListingModerationStatus({
      requestedStatus: 'Sold',
      existingStatus: 'Active',
      isSuperAdmin: false,
      autoModerateListings: true,
    }),
    'Sold'
  );
});

test('formatUpstreamDbErrorMessage extracts readable Supabase errors and redacts tokens', () => {
  const jsonErr = formatUpstreamDbErrorMessage(
    '{"code":"42501","message":"new row violates row-level security policy","hint":"Sign in as owner"}',
    'Save failed'
  );
  assert.equal(jsonErr.includes('{'), false);
  assert.equal(jsonErr.includes('row-level security policy'), true);
  assert.equal(jsonErr.includes('Sign in as owner'), true);

  const redacted = formatUpstreamDbErrorMessage('Auth failed Bearer eyJhbGciOiJIUzI1NiJ9.secret?apikey=mykey');
  assert.equal(redacted.includes('eyJhbGciOiJIUzI1NiJ9'), false);
  assert.equal(redacted.includes('mykey'), false);
});

test('evaluatePublishingPermission enforces governance overrides, role policies, countries, and KYC', () => {
  assert.equal(
    evaluatePublishingPermission({
      isSuperAdmin: true,
      profile: { can_publish: false, status: 'Suspended' },
      countryConfig: { name: 'Kenya', enabled: false },
      requireKycToPublish: true,
    }).allowed,
    true
  );

  assert.equal(
    evaluatePublishingPermission({
      isSuperAdmin: false,
      profile: { can_publish: false, status: 'Active' },
    }).allowed,
    false
  );

  assert.equal(
    evaluatePublishingPermission({
      isSuperAdmin: false,
      profile: { can_publish: true, status: 'Active' },
      userOverride: { status: 'Restricted' },
    }).allowed,
    false
  );

  assert.equal(
    evaluatePublishingPermission({
      isSuperAdmin: false,
      profile: { can_publish: true, status: 'Active' },
      roleControl: { canPublishListings: false },
    }).allowed,
    false
  );

  assert.equal(
    evaluatePublishingPermission({
      isSuperAdmin: false,
      profile: { can_publish: true, status: 'Active', kyc_status: 'Pending', is_verified: false },
      roleControl: { canPublishListings: true, requiresKycApproval: true },
    }).allowed,
    false
  );

  assert.equal(
    evaluatePublishingPermission({
      isSuperAdmin: false,
      profile: { can_publish: true, status: 'Active', kyc_status: 'Approved' },
      roleControl: { canPublishListings: true, requiresKycApproval: true },
      countryConfig: { name: 'South Africa', enabled: true },
      requireKycToPublish: true,
    }).allowed,
    true
  );
});

