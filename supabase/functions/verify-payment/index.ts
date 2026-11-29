import { fail, json, requireUser, corsHeaders } from '../_shared/http.ts';

const hmacHex = async (secret: string, value: string): Promise<string> => {
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const signature = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(value));
  return [...new Uint8Array(signature)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
};

function timingSafeEqual(a: string, b: string): boolean {
  let diff = a.length ^ b.length;
  for (let i = 0; i < Math.max(a.length, b.length); i += 1) {
    diff |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  }
  return diff === 0;
}

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }
  if (request.method !== 'POST') {
    return json({ error: 'Method not allowed.' }, 405);
  }

  try {
    const { user, adminClient } = await requireUser(request.headers.get('Authorization'));
    const { orderId, provider, paymentId, signature } = await request.json();

    if (provider !== 'razorpay') {
      throw new Error('Only Razorpay is supported for online payment verification.');
    }

    const { data: order, error } = await adminClient
      .from('orders')
      .select('id,order_code,customer_id,total,payment_method,payment_status,gateway_order_id')
      .eq('order_code', orderId)
      .single();

    if (error || !order || order.customer_id !== user.id) {
      throw new Error('Order not found or access denied.');
    }

    // Idempotent: If already marked paid, return success immediately
    if (order.payment_status === 'paid') {
      return json({ paymentStatus: 'paid', orderCode: order.order_code });
    }

    if (order.payment_status !== 'pending' || order.payment_method !== 'razorpay') {
      throw new Error('Payment cannot be verified for this order.');
    }

    const secret = Deno.env.get('RAZORPAY_KEY_SECRET');
    const keyId = Deno.env.get('RAZORPAY_KEY_ID');
    if (!secret || !keyId) {
      throw new Error('Razorpay server credentials are not configured.');
    }
    if (!paymentId || !signature || !order.gateway_order_id) {
      throw new Error('Payment verification details are incomplete.');
    }

    // Cryptographic signature verification
    const expected = await hmacHex(secret, `${order.gateway_order_id}|${paymentId}`);
    if (expected.length !== signature.length || !timingSafeEqual(expected, signature)) {
      throw new Error('Razorpay payment signature verification failed.');
    }

    // Direct gateway API verification for double security
    const basicAuth = btoa(`${keyId}:${secret}`);
    const paymentResponse = await fetch(`https://api.razorpay.com/v1/payments/${encodeURIComponent(paymentId)}`, {
      headers: { Authorization: `Basic ${basicAuth}` },
    });
    const payment = await paymentResponse.json();

    if (
      !paymentResponse.ok ||
      payment.order_id !== order.gateway_order_id ||
      payment.amount !== Math.round(order.total * 100) ||
      payment.currency !== 'INR' ||
      (payment.status !== 'captured' && payment.status !== 'authorized')
    ) {
      throw new Error('Razorpay payment is not confirmed as captured or authorized for this order.');
    }

    // Atomically mark order as paid
    const { error: updateError } = await adminClient
      .from('orders')
      .update({
        payment_status: 'paid',
        gateway_payment_id: paymentId,
        updated_at: new Date().toISOString(),
      })
      .eq('id', order.id)
      .eq('payment_status', 'pending');

    if (updateError) throw updateError;

    return json({ paymentStatus: 'paid', orderCode: order.order_code });
  } catch (error) {
    return fail(error);
  }
});
