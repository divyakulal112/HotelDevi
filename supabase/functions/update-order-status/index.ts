import { fail, json, requireUser } from '../_shared/http.ts';

const allowedStatuses = new Set(['accepted', 'cooking', 'out_for_delivery', 'ready_for_pickup', 'completed', 'cancelled']);

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') return new Response('ok', { headers: { 'Access-Control-Allow-Origin': Deno.env.get('APP_ORIGIN') ?? '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type' } });
  if (request.method !== 'POST') return json({ error: 'Method not allowed.' }, 405);
  try {
    const { user, adminClient } = await requireUser(request.headers.get('Authorization'));
    const { data: profile, error: profileError } = await adminClient.from('profiles')
      .select('role').eq('id', user.id).single();
    if (profileError || profile?.role !== 'owner') throw new Error('Owner access is required.');

    const { orderId, status } = await request.json();
    if (typeof orderId !== 'string' || !allowedStatuses.has(status)) throw new Error('Invalid order status update.');
    const { data: order, error: orderError } = await adminClient.from('orders')
      .select('id,order_type,order_status').eq('order_code', orderId).single();
    if (orderError || !order) throw new Error('Order not found.');
    if ((status === 'out_for_delivery' && order.order_type !== 'delivery')
      || (status === 'ready_for_pickup' && order.order_type !== 'pickup')) {
      throw new Error('That status does not match the order fulfillment type.');
    }

    const { error: updateError } = await adminClient.from('orders')
      .update({ order_status: status, updated_at: new Date().toISOString() }).eq('id', order.id);
    if (updateError) throw updateError;
    return json({ orderId, status });
  } catch (error) {
    return fail(error);
  }
});
