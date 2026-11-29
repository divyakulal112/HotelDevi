/**
 * Utility functions for reliable Supabase password recovery handling.
 */

export const sanitizeRecoveryHash = () => {
  if (typeof window === 'undefined' || !window.location.hash) return;
  try {
    const rawHash = window.location.hash;
    // Fix instances where redirectTo contained #reset-password before Supabase appended tokens
    if (rawHash.startsWith('#reset-password#')) {
      window.location.hash = rawHash.replace(/^#reset-password#/, '#');
    } else if (rawHash.startsWith('#reset-password?')) {
      window.location.hash = rawHash.replace(/^#reset-password\?/, '#');
    } else if (rawHash.includes('#access_token=') && rawHash.indexOf('#access_token=') > 0) {
      const idx = rawHash.lastIndexOf('#access_token=');
      window.location.hash = rawHash.substring(idx);
    }
  } catch (err) {
    console.warn('Could not sanitize auth hash:', err);
  }
};

export const parseRecoveryUrl = (urlInput) => {
  if (typeof window === 'undefined' && !urlInput) {
    return {
      isRecovery: false,
      hasTokens: false,
      urlError: null,
      type: null,
      errorCode: null,
    };
  }

  const url = urlInput ? new URL(urlInput, 'http://localhost:5173') : new URL(window.location.href);

  let hashClean = url.hash.startsWith('#') ? url.hash.slice(1) : url.hash;
  if (hashClean.includes('#')) {
    const parts = hashClean.split('#');
    hashClean = parts[parts.length - 1];
  }

  const hashParams = new URLSearchParams(hashClean);
  const searchParams = url.searchParams;

  const error = hashParams.get('error') || searchParams.get('error') || null;
  const errorCode = hashParams.get('error_code') || searchParams.get('error_code') || null;
  const errorDescription = hashParams.get('error_description') || searchParams.get('error_description') || null;
  const type = hashParams.get('type') || searchParams.get('type') || null;
  const accessToken = hashParams.get('access_token');
  const code = searchParams.get('code');

  const isRecoveryPath =
    url.pathname === '/reset-password' ||
    url.pathname.startsWith('/reset-password') ||
    url.pathname === '/reset-password/';
  const isRecoveryHash = url.hash.includes('reset-password') || url.hash.includes('type=recovery');
  const isRecoverySearch = url.search.includes('reset_password') || searchParams.get('type') === 'recovery';
  const isRecoveryError = Boolean(
    error && (errorCode === 'otp_expired' || errorDescription?.toLowerCase().includes('email') || errorDescription?.toLowerCase().includes('token'))
  );

  const isRecovery =
    isRecoveryPath ||
    isRecoveryHash ||
    isRecoverySearch ||
    isRecoveryError ||
    type === 'recovery' ||
    Boolean(code && isRecoveryPath);

  let friendlyError = null;
  if (error || errorCode || errorDescription) {
    if (errorCode === 'otp_expired' || errorDescription?.toLowerCase().includes('expired')) {
      friendlyError =
        'Your password reset link has expired or has already been used. For your security, reset links can only be used once.';
    } else if (errorDescription) {
      friendlyError = decodeURIComponent(errorDescription.replace(/\+/g, ' '));
    } else {
      friendlyError = 'The password reset link is invalid or malformed.';
    }
  }

  return {
    isRecovery,
    hasTokens: Boolean(accessToken || code),
    urlError: friendlyError,
    type,
    errorCode,
    code,
  };
};

export const cleanRecoveryUrl = () => {
  if (typeof window === 'undefined' || !window.history?.replaceState) return;
  try {
    const cleanUrl = window.location.pathname === '/reset-password' ? '/' : window.location.pathname;
    window.history.replaceState(null, '', cleanUrl);
  } catch (err) {
    console.warn('Could not clean auth URL:', err);
  }
};
