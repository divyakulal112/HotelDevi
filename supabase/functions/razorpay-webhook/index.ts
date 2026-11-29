import { clients, json } from '../_shared/http.ts';

const hex = (bytes: ArrayBuffer) =>
  [...new Uint8Array(bytes)].map((byte) => byte.toString(16).padStart(2, '0')).join('');

const hmac = async (secret: string, value: string) => {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return hex(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(value)));
};

const matches = (left: string, right: string) => {
  let mismatch = left.length ^ right.length;
  for (let index = 0; index < Math.max(left.length, right.length); index += 1) {
    mismatch |= (left.charCodeAt(index) || 0) ^ (right.charCodeAt(index) || 0);
  }
  return mismatch === 0;
};

Deno.serve(async (request) => {
  if (request.method !== 'POST') return json({ error: 'Method not allowed.' }, 405);
  try {
    const webhookSecret = Deno.env.get('RAZORPAY_WEBHOOK_SECRET');
    const signature = request.headers.get('x-razorpay-signature');
    const eventId = request.headers.get('x-razorpay-event-id');
    if (!webhookSecret || !signature || !eventId) return json({ error: 'Missing webhook verification headers.' }, 401);
    const rawBody = await request.text();
    const expected = await hmac(webhookSecret, rawBody);
    if (!matches(expected, signature)) return json({ error: 'Invalid webhook signature.' }, 401);

    const payload = JSON.parse(rawBody);
    const { adminClient } = clients('');
    const { data: seenEvent, error: seenError } = await adminClient.from('payment_webhook_events')
      .select('event_id').eq('provider', 'razorpay').eq('event_id', eventId).maybeSingle();
    if (seenError) throw seenError;
    if (seenEvent) return json({ received: true, duplicate: true });

    if (payload.event === 'payment.captured') {
      const payment = payload.payload?.payment?.entity;
      const gatewayOrderId = payment?.order_id;
      const paymentId = payment?.id;
      const amount = payment?.amount;
      if (!gatewayOrderId || !paymentId || !Number.isInteger(amount)) return json({ error: 'Malformed captured-payment event.' }, 400);
      const { data: order, error: orderError } = await adminClient.from('orders')
        .select('id,total,payment_status').eq('gateway_order_id', gatewayOrderId).single();
      if (orderError || !order || amount !== order.total * 100) return json({ error: 'Payment does not match an order.' }, 400);
      if (order.payment_status === 'pending') {
        const { error: updateError } = await adminClient.from('orders').update({
          payment_status: 'paid',
          gateway_payment_id: paymentId,
        }).eq('id', order.id).eq('payment_status', 'pending');
        if (updateError) throw updateError;
      }
    } else if (payload.event === 'payment.failed') {
      const payment = payload.payload?.payment?.entity;
      if (payment?.order_id) {
        const { error: updateError } = await adminClient.from('orders').update({ payment_status: 'failed' })
          .eq('gateway_order_id', payment.order_id).eq('payment_status', 'pending');
        if (updateError) throw updateError;
      }
    }
    const { error: eventError } = await adminClient.from('payment_webhook_events')
      .insert({ provider: 'razorpay', event_id: eventId });
    if (eventError?.code !== '23505' && eventError) throw eventError;
    return json({ received: true });
  } catch (error) {
    console.error('Razorpay webhook processing failed:', error);
    return json({ error: 'Webhook processing failed.' }, 500);
  }
});
