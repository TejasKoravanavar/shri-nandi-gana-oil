import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { sendOrderNotifications } from '@/lib/notifications';

export async function POST(request: Request) {
  try {
    const supabase = await createClient();

    // Get current user
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const {
      items,
      shippingAddress,
      paymentMethod,
      subtotal,
      gstAmount,
      shippingAmount,
      totalAmount,
    } = body;

    if (!items || items.length === 0 || !shippingAddress) {
      return NextResponse.json({ error: 'Invalid order details' }, { status: 400 });
    }

    // 1. Create order header
    const { data: order, error: orderErr } = await supabase
      .from('orders')
      .insert({
        user_id: user.id,
        payment_method: paymentMethod,
        payment_status: 'pending',
        status: 'pending',
        subtotal,
        gst_amount: gstAmount,
        shipping_amount: shippingAmount,
        total_amount: totalAmount,
        shipping_address: shippingAddress,
      })
      .select()
      .single();

    if (orderErr) {
      console.error('Create order error:', orderErr);
      return NextResponse.json({ error: 'Failed to create order' }, { status: 500 });
    }

    // 2. Insert order items
    const orderItems = items.map((item: { product_id: string; variant_id: string; product_name: string; variant_size: string; quantity: number; price: number }) => ({
      order_id: order.id,
      product_id: item.product_id,
      variant_id: item.variant_id,
      product_name: item.product_name,
      variant_size: item.variant_size,
      quantity: item.quantity,
      unit_price: item.price,
      total_price: item.price * item.quantity,
    }));

    const { error: itemsErr } = await supabase.from('order_items').insert(orderItems);

    if (itemsErr) {
      console.error('Insert order items error:', itemsErr);
      // Rollback order header
      await supabase.from('orders').delete().eq('id', order.id);
      return NextResponse.json({ error: 'Failed to create order items' }, { status: 500 });
    }

    if (paymentMethod === 'cod') {
      try {
        await sendOrderNotifications(order.id, user.id);
      } catch (err) {
        console.error('Failed to send COD order notifications:', err);
      }
    }

    return NextResponse.json({ success: true, order });
  } catch (error) {
    console.error('Post order handler error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
