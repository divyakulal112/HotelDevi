import { fail, json, requireUser, corsHeaders } from '../_shared/http.ts';

const basicAuth = (username: string, password: string) => btoa(`${username}:${password}`);

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }
  if (request.method !== 'POST') {
    return json({ error: 'Method not allowed.' }, 405);
  }

  try {
    const { user, adminClient } = await requireUser(request.headers.get('Authorization'));
    const { orderId, provider } = await request.json();

    if (provider !== 'razorpay') {
      throw new Error('Only Razorpay is supported for online payment.');
    }

    const { data: order, error } = await adminClient
      .from('orders')
      .select('id,order_code,customer_id,total,payment_method,payment_status')
      .eq('order_code', orderId)
      .single();

    if (error || !order || order.customer_id !== user.id) {
      throw new Error('Order not found or access denied.');
    }
    if (order.payment_method !== 'razorpay') {
      throw new Error('This order is not set up for Razorpay online payment.');
    }
    if (order.payment_status === 'paid') {
      throw new Error('This order has already been paid.');
    }
    if (order.payment_status !== 'pending') {
      throw new Error('This order is not awaiting payment.');
    }

    const keyId = Deno.env.get('RAZORPAY_KEY_ID');
    const keySecret = Deno.env.get('RAZORPAY_KEY_SECRET');
    if (!keyId || !keySecret) {
      throw new Error('Razorpay credentials (RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET) are not configured in Supabase Edge Function secrets.');
    }

    const liveMode = Deno.env.get('PAYMENT_MODE') === 'live';
    if (liveMode && !keyId.startsWith('rzp_live_')) {
      throw new Error('Configured for live mode but RAZORPAY_KEY_ID does not start with rzp_live_.');
    }
    if (!liveMode && !keyId.startsWith('rzp_test_')) {
      throw new Error('Configured for test mode but RAZORPAY_KEY_ID does not start with rzp_test_. Please use your Razorpay Test Key.');
    }

    const amountInPaise = Math.round(order.total * 100);
    const result = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        Authorization: `Basic ${basicAuth(keyId, keySecret)}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount: amountInPaise,
        currency: 'INR',
        receipt: order.order_code,
        notes: {
          order_id: order.order_code,
          customer_id: user.id,
          hotel: 'Sri Devi Hotel',
        },
      }),
    });

    const gatewayOrder = await result.json();
    if (!result.ok) {
      console.error('Razorpay order creation failed:', gatewayOrder);
      throw new Error(gatewayOrder.error?.description || 'Razorpay order creation failed. Please check credentials or retry.');
    }

    const { error: updateError } = await adminClient
      .from('orders')
      .update({ gateway_order_id: gatewayOrder.id })
      .eq('id', order.id);

    if (updateError) throw updateError;

    return json({
      provider: 'razorpay',
      keyId,
      gatewayOrderId: gatewayOrder.id,
      amount: gatewayOrder.amount,
      currency: 'INR',
      orderCode: order.order_code,
    });
  } catch (error) {
    return fail(error);
  }
});
