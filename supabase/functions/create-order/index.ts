import { fail, json, requireUser, corsHeaders } from '../_shared/http.ts';
import { isCashPaymentAllowed } from '../_shared/paymentPolicy.ts';
import {
  calculateHaversineDistanceKm,
  calculateDeliveryFee,
  RESTAURANT_COORDINATES,
  MAX_DELIVERY_DISTANCE_KM,
} from '../_shared/deliveryDistance.ts';

const money = (value: number) => Math.round(value);

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }
  if (request.method !== 'POST') {
    return json({ error: 'Method not allowed.' }, 405);
  }

  try {
    const { user, adminClient } = await requireUser(request.headers.get('Authorization'));
    const body = await request.json();
    const {
      items,
      customerName,
      customerPhone,
      orderType,
      deliveryAddress,
      deliveryLandmark,
      deliveryDistanceKm,
      customerCoordinates,
      timeSlot,
      note,
      paymentMethod,
    } = body;

    if (!Array.isArray(items) || items.length < 1 || items.length > 40) {
      throw new Error('Your cart is empty or invalid.');
    }
    if (!['delivery', 'pickup'].includes(orderType)) {
      throw new Error('Choose delivery or pickup.');
    }
    if (!['razorpay', 'cash'].includes(paymentMethod)) {
      throw new Error('Choose a supported payment method (Razorpay or Cash).');
    }
    if (typeof customerName !== 'string' || customerName.trim().length < 2 || customerName.length > 100) {
      throw new Error('Enter a valid name.');
    }
    if (
      typeof customerPhone !== 'string' ||
      !/^\+?[\d\s()-]{10,19}$/.test(customerPhone) ||
      customerPhone.replace(/\D/g, '').length < 10 ||
      customerPhone.replace(/\D/g, '').length > 15
    ) {
      throw new Error('Enter a valid 10-digit phone number.');
    }
    if (orderType === 'delivery' && (typeof deliveryAddress !== 'string' || !deliveryAddress.trim())) {
      throw new Error('Enter your delivery address.');
    }

    const quantities = new Map<string, number>();
    for (const item of items) {
      if (typeof item?.id !== 'string' || !Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 99) {
        throw new Error('An item in your cart is invalid.');
      }
      quantities.set(item.id, (quantities.get(item.id) ?? 0) + item.quantity);
    }
    if ([...quantities.values()].some((quantity) => quantity > 99)) {
      throw new Error('An item quantity exceeds the allowed limit.');
    }

    const { data: menuItems, error: menuError } = await adminClient
      .from('menu_items')
      .select('id,name,price,is_veg,is_available')
      .in('id', [...quantities.keys()]);

    if (menuError) throw menuError;
    if (!menuItems || menuItems.length !== quantities.size) {
      throw new Error('Some menu items are no longer available in the restaurant catalog.');
    }
    if (menuItems.some((item) => !item.is_available)) {
      throw new Error('A dish in your cart is sold out for today.');
    }

    const orderItems = menuItems.map((item) => ({
      id: item.id,
      name: item.name,
      price: item.price,
      quantity: quantities.get(item.id),
      isVeg: item.is_veg,
    }));
    const subtotal = orderItems.reduce((sum, item) => sum + item.price * (item.quantity ?? 1), 0);

    // Distance-based delivery charges (Maximum 3 km)
    let deliveryFee = 0;
    let validatedDistanceKm = 0;

    if (orderType === 'delivery') {
      if (
        customerCoordinates &&
        typeof customerCoordinates.latitude === 'number' &&
        typeof customerCoordinates.longitude === 'number'
      ) {
        validatedDistanceKm = calculateHaversineDistanceKm(
          RESTAURANT_COORDINATES.latitude,
          RESTAURANT_COORDINATES.longitude,
          customerCoordinates.latitude,
          customerCoordinates.longitude
        );
      } else if (typeof deliveryDistanceKm === 'number' && deliveryDistanceKm > 0) {
        validatedDistanceKm = Math.round(deliveryDistanceKm * 100) / 100;
      } else {
        // Safe default within base tier (0–500 m)
        validatedDistanceKm = 0.5;
      }

      const feeCalc = calculateDeliveryFee(validatedDistanceKm);
      if (!feeCalc.allowed) {
        throw new Error(
          feeCalc.message ||
            `Delivery is only available up to ${MAX_DELIVERY_DISTANCE_KM} km from Sri Devi Hotel (Tiptur). Your address is ${validatedDistanceKm.toFixed(1)} km away.`
        );
      }
      deliveryFee = feeCalc.fee;
    }

    // Separate Restaurant GST and Packaging charges are removed
    const taxes = 0;
    const packagingFee = 0;
    const total = subtotal + deliveryFee;

    if (paymentMethod === 'cash' && !isCashPaymentAllowed(total)) {
      throw new Error('Cash on Delivery is only available for orders up to ₹1,000. Please select Razorpay online payment.');
    }

    const orderCode = `SDH-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
    // COD orders use a specific payment status so the owner dashboard can distinguish them from
    // unpaid online orders. Razorpay orders start as 'pending' until verify-payment is called.
    const paymentStatus =
      paymentMethod === 'cash'
        ? orderType === 'pickup'
          ? 'cash_on_pickup'
          : 'cash_on_delivery'
        : 'pending';

    const { data: order, error: insertError } = await adminClient.from('orders').insert({
      order_code: orderCode,
      customer_id: user.id,
      customer_name: customerName.trim(),
      customer_phone: customerPhone.trim(),
      order_type: orderType,
      delivery_address: orderType === 'delivery' ? deliveryAddress.trim() : '',
      delivery_landmark: typeof deliveryLandmark === 'string' ? deliveryLandmark.trim() : '',
      time_slot: typeof timeSlot === 'string' ? timeSlot.slice(0, 80) : '',
      note: typeof note === 'string' ? note.slice(0, 500) : '',
      items: orderItems,
      subtotal,
      delivery_fee: deliveryFee,
      taxes,
      packaging_fee: packagingFee,
      total,
      payment_method: paymentMethod,
      payment_status: paymentStatus,
      payment_provider: paymentMethod === 'cash' ? null : 'razorpay',
    }).select('id,order_code,customer_id,customer_name,customer_phone,order_type,delivery_address,delivery_landmark,time_slot,note,items,subtotal,delivery_fee,taxes,packaging_fee,total,order_status,payment_method,payment_status,created_at').single();

    if (insertError) throw insertError;

    return json({
      order: {
        ...order,
        id: order.order_code,
        customerName: order.customer_name,
        customerPhone: order.customer_phone,
        orderType: order.order_type,
        deliveryAddress: order.delivery_address,
        deliveryLandmark: order.delivery_landmark,
        timeSlot: order.time_slot,
        orderStatus: order.order_status,
        paymentStatus: order.payment_status,
        paymentMethod: order.payment_method,
        placedAt: order.created_at,
      },
    }, 201);
  } catch (error) {
    return fail(error);
  }
});
