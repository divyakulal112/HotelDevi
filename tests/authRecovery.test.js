import test from 'node:test';
import assert from 'node:assert/strict';
import { parseRecoveryUrl, getAuthRedirectUrl, PRODUCTION_SITE_URL } from '../src/utils/authRecovery.js';

test('detects clean recovery URL with tokens', () => {
  const result = parseRecoveryUrl('http://localhost:5173/reset-password#access_token=xyz123&type=recovery');
  assert.equal(result.isRecovery, true);
  assert.equal(result.hasTokens, true);
  assert.equal(result.type, 'recovery');
  assert.equal(result.urlError, null);
});

test('detects hash recovery tokens at root origin', () => {
  const result = parseRecoveryUrl('http://localhost:5173/#access_token=xyz123&type=recovery');
  assert.equal(result.isRecovery, true);
  assert.equal(result.hasTokens, true);
  assert.equal(result.type, 'recovery');
  assert.equal(result.urlError, null);
});

test('detects and clarifies expired recovery link in hash', () => {
  const result = parseRecoveryUrl(
    'http://localhost:5173/#error=access_denied&error_code=otp_expired&error_description=Email+link+is+invalid+or+has+expired'
  );
  assert.equal(result.isRecovery, true);
  assert.equal(result.hasTokens, false);
  assert.equal(result.errorCode, 'otp_expired');
  assert.match(result.urlError, /expired or has already been used/i);
});

test('detects and clarifies expired recovery link in search query', () => {
  const result = parseRecoveryUrl(
    'http://localhost:5173/?error=access_denied&error_code=otp_expired&error_description=Email+link+is+invalid+or+has+expired'
  );
  assert.equal(result.isRecovery, true);
  assert.equal(result.hasTokens, false);
  assert.equal(result.errorCode, 'otp_expired');
  assert.match(result.urlError, /expired or has already been used/i);
});

test('detects PKCE code callback on /reset-password route', () => {
  const result = parseRecoveryUrl('http://localhost:5173/reset-password?code=pkce-auth-code-123');
  assert.equal(result.isRecovery, true);
  assert.equal(result.hasTokens, true);
  assert.equal(result.code, 'pkce-auth-code-123');
  assert.equal(result.urlError, null);
});

test('detects legacy multiple hash fragment without crashing', () => {
  const result = parseRecoveryUrl('http://localhost:5173/#reset-password#access_token=token123&type=recovery');
  assert.equal(result.isRecovery, true);
  assert.equal(result.hasTokens, true);
  assert.equal(result.type, 'recovery');
});

test('returns false for normal homepage visits', () => {
  const result = parseRecoveryUrl('http://localhost:5173/');
  assert.equal(result.isRecovery, false);
  assert.equal(result.hasTokens, false);
  assert.equal(result.urlError, null);
});

test('getAuthRedirectUrl defaults to production site URL in non-browser context', () => {
  const url = getAuthRedirectUrl('/reset-password');
  assert.equal(url, 'https://hotel-devi-xmxz.vercel.app/reset-password');
});

test('getAuthRedirectUrl respects production URL constant', () => {
  assert.equal(PRODUCTION_SITE_URL, 'https://hotel-devi-xmxz.vercel.app');
});

test('getAuthRedirectUrl handles window.location.origin on production domain', () => {
  global.window = {
    location: {
      origin: 'https://hotel-devi-xmxz.vercel.app'
    }
  };
  const url = getAuthRedirectUrl('/reset-password');
  assert.equal(url, 'https://hotel-devi-xmxz.vercel.app/reset-password');
  delete global.window;
});

test('getAuthRedirectUrl preserves localhost origin during local development', () => {
  global.window = {
    location: {
      origin: 'http://localhost:5173'
    }
  };
  const url = getAuthRedirectUrl('/reset-password');
  assert.equal(url, 'http://localhost:5173/reset-password');
  delete global.window;
});
