import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ALLOWED_OPENROUTER_MODELS,
  computeAuthoritativeStayTotals,
  mapOpenRouterModel,
  rejectRawCardSensitiveFields,
  resolveClientBucketIp,
} from '../lib/serverSecurityCore.ts';
import { escapeCsvCell, sanitizeSafeUrl } from '../lib/security.ts';

test('mapOpenRouterModel strictly allowlists model IDs and rejects arbitrary slash models', () => {
  assert.equal(mapOpenRouterModel('google/gemini-2.5-pro', 'openrouter'), 'google/gemini-2.5-pro');
  assert.equal(mapOpenRouterModel('anthropic/claude-3.5-sonnet', 'openrouter'), 'anthropic/claude-3.5-sonnet');

  const untrusted = mapOpenRouterModel('attacker-org/expensive-private-model', 'openrouter');
  assert.equal(ALLOWED_OPENROUTER_MODELS.has(untrusted), true);
  assert.equal(untrusted, 'google/gemini-2.5-flash');

  const altUntrusted = mapOpenRouterModel('custom/unlisted', 'alternative', '');
  assert.equal(altUntrusted, 'gpt-4o-mini');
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
