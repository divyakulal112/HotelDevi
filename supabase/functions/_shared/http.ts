import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

export const corsHeaders = {
  'Access-Control-Allow-Origin': Deno.env.get('APP_ORIGIN') ?? '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

export const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });

export const clients = (authorization: string) => {
  const url = Deno.env.get('SUPABASE_URL');
  const anonKey = Deno.env.get('SUPABASE_ANON_KEY');
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!url || !anonKey || !serviceKey) throw new Error('Supabase server configuration is incomplete.');
  const userClient = createClient(url, anonKey, {
    global: { headers: { Authorization: authorization } },
    auth: { persistSession: false },
  });
  const adminClient = createClient(url, serviceKey, { auth: { persistSession: false } });
  return { userClient, adminClient };
};

export const requireUser = async (authorization: string | null) => {
  if (!authorization?.startsWith('Bearer ')) throw new Error('Sign in to continue.');
  const { userClient, adminClient } = clients(authorization);
  const { data, error } = await userClient.auth.getUser();
  if (error || !data.user) throw new Error('Your session is invalid or expired.');
  return { user: data.user, userClient, adminClient };
};

export const fail = (error: unknown) =>
  json({ error: error instanceof Error ? error.message : 'Request failed.' }, 400);
