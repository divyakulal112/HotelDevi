import { createClient } from '@supabase/supabase-js';
import { sanitizeRecoveryHash } from '../utils/authRecovery';

// Sanitize URL hash to fix any double fragments before Supabase parses them
sanitizeRecoveryHash();

export const getSupabaseConfig = () => {
  const url = import.meta.env?.VITE_SUPABASE_URL?.trim() || '';
  const anonKey = import.meta.env?.VITE_SUPABASE_ANON_KEY?.trim() || '';
  const isPlaceholder =
    !url ||
    !anonKey ||
    url.includes('your-project') ||
    anonKey.includes('your-supabase-anon-key');

  return {
    url,
    anonKey,
    isConfigured: Boolean(!isPlaceholder && url.startsWith('http')),
  };
};

export const isSupabaseConfigured = () => {
  return getSupabaseConfig().isConfigured;
};

const config = getSupabaseConfig();

export const supabase = config.isConfigured
  ? createClient(config.url, config.anonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;

export const invokeFunction = async (name, body) => {
  if (!supabase) {
    throw new Error(
      'Secure ordering is unavailable until Supabase is configured. Please provide VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your .env file.'
    );
  }
  const { data, error } = await supabase.functions.invoke(name, { body });
  if (error) {
    // FunctionsHttpError wraps the actual server message inside error.context (a Response object).
    // Unwrap it so callers see the real error, not the generic "non-2xx status code" string.
    if (error.context && typeof error.context.json === 'function') {
      try {
        const serverBody = await error.context.json();
        throw new Error(serverBody?.error || serverBody?.message || error.message);
      } catch (parseErr) {
        // If we threw a new Error above, re-throw it; otherwise fall through.
        if (parseErr !== error) throw parseErr;
      }
    }
    throw error;
  }
  return data;
};
