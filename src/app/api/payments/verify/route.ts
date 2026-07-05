import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { createClient } from '@/lib/supabase/server';
import { sendOrderNotifications } from '@/lib/notifications';

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, order_id } = body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return NextResponse.json(
        { error: 'Missing payment details' },
        { status: 400 }
      );
    }

    // Verify signature
    const secret = process.env.RAZORPAY_KEY_SECRET;
    if (!secret) {
      return NextResponse.json(
        { error: 'Payment verification not configured' },
        { status: 503 }
      );
    }

    const generatedSignature = crypto
      .createHmac('sha256', secret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    const isValid = crypto.timingSafeEqual(
      Buffer.from(generatedSignature),
      Buffer.from(razorpay_signature)
    );

    if (!isValid) {
      return NextResponse.json(
        { error: 'Invalid payment signature' },
        { status: 400 }
      );
    }

    // Update order status
    if (order_id) {
      const { error } = await supabase
        .from('orders')
        .update({
          payment_status: 'paid',
          status: 'confirmed',
          razorpay_payment_id,
          razorpay_signature,
        })
        .eq('id', order_id)
        .eq('user_id', user.id);

      if (error) {
        console.error('Order update error:', error);
        return NextResponse.json(
          { error: 'Failed to update order' },
          { status: 500 }
        );
      }

      // Send order confirmation notifications
      try {
        await sendOrderNotifications(order_id, user.id);
      } catch (notifErr) {
        console.error('Order notification error:', notifErr);
      }
    }

    return NextResponse.json({ success: true, verified: true });
  } catch (error) {
    console.error('Payment verification error:', error);
    return NextResponse.json(
      { error: 'Payment verification failed' },
      { status: 500 }
    );
  }
}

async function sendOrderConfirmation(
  supabase: Awaited<ReturnType<typeof createClient>>,
  orderId: string,
  userId: string
) {
  const { data: order } = await supabase
    .from('orders')
    .select('*, order_items:order_items(*)')
    .eq('id', orderId)
    .single();

  if (!order) return;

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single();

  const { data: authUser } = await supabase.auth.admin.getUserById(userId);
  const email = authUser?.user?.email;

  if (process.env.RESEND_API_KEY && email) {
    try {
      const { Resend } = await import('resend');
      const resend = new Resend(process.env.RESEND_API_KEY);

      const items = (order.order_items as Array<{ product_name: string; variant_size: string; quantity: number; unit_price: number; total_price: number }>)
        .map(
          (item) =>
            `<tr>
              <td style="padding: 8px; border-bottom: 1px solid #eee;">${item.product_name} (${item.variant_size})</td>
              <td style="padding: 8px; border-bottom: 1px solid #eee; text-align: center;">${item.quantity}</td>
              <td style="padding: 8px; border-bottom: 1px solid #eee; text-align: right;">₹${item.unit_price}</td>
              <td style="padding: 8px; border-bottom: 1px solid #eee; text-align: right;">₹${item.total_price}</td>
            </tr>`
        )
        .join('');

      await resend.emails.send({
        from: 'Shri Nandi Cold Press Oil <onboarding@resend.dev>',
        to: email,
        subject: `Order Confirmed - ${order.order_number}`,
        html: `
          <div style="font-family: Georgia, serif; max-width: 600px; margin: 0 auto;">
            <div style="text-align: center; padding: 20px; background: #1a3c2a; color: #faf7f0; border-radius: 12px 12px 0 0;">
              <h1 style="margin: 0;">Order Confirmed! 🎉</h1>
              <p style="color: #c8a45e; margin: 5px 0 0;">Shri Nandi Cold Press Oil</p>
            </div>
            <div style="padding: 30px; background: white;">
              <p>Dear ${profile?.full_name || 'Customer'},</p>
              <p>Thank you for your order! Here are the details:</p>
              <p><strong>Order Number:</strong> ${order.order_number}</p>
              <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
                <thead>
                  <tr style="background: #f5f0e8;">
                    <th style="padding: 8px; text-align: left;">Product</th>
                    <th style="padding: 8px; text-align: center;">Qty</th>
                    <th style="padding: 8px; text-align: right;">Price</th>
                    <th style="padding: 8px; text-align: right;">Total</th>
                  </tr>
                </thead>
                <tbody>${items}</tbody>
              </table>
              <div style="text-align: right; margin-top: 10px;">
                <p>Subtotal: ₹${order.subtotal}</p>
                <p>GST (5%): ₹${order.gst_amount}</p>
                <p>Shipping: ${order.shipping_amount > 0 ? `₹${order.shipping_amount}` : 'FREE'}</p>
                ${order.discount_amount > 0 ? `<p>Discount: -₹${order.discount_amount}</p>` : ''}
                <p style="font-size: 18px; font-weight: bold; color: #1a3c2a;">Total: ₹${order.total_amount}</p>
              </div>
              <p style="color: #666; font-size: 14px; margin-top: 20px;">For queries, contact us at +91 94491 65397</p>
            </div>
            <div style="text-align: center; padding: 15px; background: #f5f0e8; border-radius: 0 0 12px 12px; font-size: 12px; color: #666;">
              <p>FSSAI: 21222081000457 | Hombal, Gadag, Karnataka</p>
            </div>
          </div>
        `,
      });
    } catch (emailErr) {
      console.error('Order email error:', emailErr);
    }
  }
}
