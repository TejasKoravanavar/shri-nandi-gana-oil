import { createClient } from '@supabase/supabase-js';
import { Resend } from 'resend';
import twilio from 'twilio';

// Create a service-role supabase client that has admin rights
const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function sendOrderNotifications(orderId: string, userId: string) {
  try {
    console.log(`[Notification] Preparing notifications for order: ${orderId}`);

    // 1. Fetch order details
    const { data: order, error: orderErr } = await supabaseAdmin
      .from('orders')
      .select('*, order_items(*)')
      .eq('id', orderId)
      .single();

    if (orderErr || !order) {
      console.error('[Notification] Error fetching order:', orderErr);
      return;
    }

    // 2. Fetch profile details
    const { data: profile } = await supabaseAdmin
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();

    // 3. Fetch auth user details (to get email)
    const { data: authData } = await supabaseAdmin.auth.admin.getUserById(userId);
    const customerEmail = authData?.user?.email;

    const customerName = profile?.full_name || order.shipping_address?.full_name || 'Customer';
    const customerPhone = profile?.phone || order.shipping_address?.phone || 'N/A';

    // 4. Construct items table HTML
    const items = (order.order_items || []).map(
      (item: any) =>
        `<tr>
          <td style="padding: 8px; border-bottom: 1px solid #eee;">${item.product_name} (${item.variant_size})</td>
          <td style="padding: 8px; border-bottom: 1px solid #eee; text-align: center;">${item.quantity}</td>
          <td style="padding: 8px; border-bottom: 1px solid #eee; text-align: right;">₹${item.unit_price}</td>
          <td style="padding: 8px; border-bottom: 1px solid #eee; text-align: right;">₹${item.total_price}</td>
        </tr>`
    ).join('');

    const textItems = (order.order_items || []).map(
      (item: any) => `${item.product_name} (${item.variant_size}) x${item.quantity}`
    ).join(', ');

    // 5. Send emails via Resend
    if (process.env.RESEND_API_KEY) {
      const resend = new Resend(process.env.RESEND_API_KEY);

      // A. Send confirmation email to Customer (if email is available)
      if (customerEmail) {
        try {
          await resend.emails.send({
            from: 'Shri Nandi Gana Oil <onboarding@resend.dev>',
            to: customerEmail,
            subject: `Order Confirmed - ${order.order_number}`,
            html: `
              <div style="font-family: Georgia, serif; max-width: 600px; margin: 0 auto;">
                <div style="text-align: center; padding: 20px; background: #1a3c2a; color: #faf7f0; border-radius: 12px 12px 0 0;">
                  <h1 style="margin: 0;">Order Confirmed! 🎉</h1>
                  <p style="color: #c8a45e; margin: 5px 0 0;">Shri Nandi Gana Oil</p>
                </div>
                <div style="padding: 30px; background: white;">
                  <p>Dear ${customerName},</p>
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
                    <p style="font-size: 18px; font-weight: bold; color: #1a3c2a;">Total: ₹${order.total_amount}</p>
                  </div>
                  <p style="color: #666; font-size: 14px; margin-top: 20px;">For queries, contact us at +91 94491 65397</p>
                </div>
                <div style="text-align: center; padding: 15px; background: #f5f0e8; border-radius: 0 0 12px 12px; font-size: 12px; color: #666;">
                  <p>FSSAI: 21222081000457 | Hombal, Gadag, Karnataka</p>
                </div>
              </div>
            `
          });
          console.log('[Notification] Confirmation email sent to customer.');
        } catch (customerEmailErr) {
          console.error('[Notification] Error sending customer email:', customerEmailErr);
        }
      }

      // B. Send notification email to Admin (tejasmk0529@gmail.com)
      try {
        await resend.emails.send({
          from: 'Shri Nandi Gana Oil <onboarding@resend.dev>',
          to: 'tejasmk0529@gmail.com',
          subject: `🚨 NEW ORDER PLACED - ${order.order_number}`,
          html: `
            <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 12px;">
              <h2 style="color: #1a3c2a; margin-top: 0;">New Order Alert! 📦</h2>
              <p>An order has been placed on the website. Details below:</p>
              <hr style="border: none; border-top: 1px solid #eee;" />
              <p><strong>Order Number:</strong> ${order.order_number}</p>
              <p><strong>Customer Name:</strong> ${customerName}</p>
              <p><strong>Customer Phone:</strong> ${customerPhone}</p>
              <p><strong>Customer Email:</strong> ${customerEmail || 'N/A'}</p>
              <p><strong>Payment Method:</strong> ${order.payment_method.toUpperCase()}</p>
              <p><strong>Total Amount:</strong> ₹${order.total_amount}</p>
              
              <h3 style="color: #1a3c2a; margin-top: 20px;">Items:</h3>
              <table style="width: 100%; border-collapse: collapse;">
                <thead>
                  <tr style="background: #f9f9f9; font-size: 12px; text-align: left;">
                    <th style="padding: 6px; border-bottom: 1px solid #eee;">Product</th>
                    <th style="padding: 6px; border-bottom: 1px solid #eee; text-align: center;">Qty</th>
                    <th style="padding: 6px; border-bottom: 1px solid #eee; text-align: right;">Total</th>
                  </tr>
                </thead>
                <tbody>
                  ${(order.order_items || []).map((item: any) => `
                    <tr style="font-size: 13px;">
                      <td style="padding: 6px; border-bottom: 1px solid #eee;">${item.product_name} (${item.variant_size})</td>
                      <td style="padding: 6px; border-bottom: 1px solid #eee; text-align: center;">${item.quantity}</td>
                      <td style="padding: 6px; border-bottom: 1px solid #eee; text-align: right;">₹${item.total_price}</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>

              <h3 style="color: #1a3c2a; margin-top: 20px;">Shipping Address:</h3>
              <p style="font-size: 13px; color: #555; background: #f9f9f9; padding: 10px; border-radius: 8px;">
                ${order.shipping_address?.address_line1}<br/>
                ${order.shipping_address?.address_line2 ? `${order.shipping_address?.address_line2}<br/>` : ''}
                ${order.shipping_address?.city}, ${order.shipping_address?.state} - ${order.shipping_address?.pincode}
              </p>
            </div>
          `
        });
        console.log('[Notification] Admin alert email sent.');
      } catch (adminEmailErr) {
        console.error('[Notification] Error sending admin email:', adminEmailErr);
      }
    }

    // 6. Send SMS alerts via Twilio to Customer and Admin (+917892376987)
    if (
      process.env.TWILIO_ACCOUNT_SID &&
      process.env.TWILIO_AUTH_TOKEN &&
      process.env.TWILIO_PHONE_NUMBER
    ) {
      try {
        const client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);

        // Format customer phone
        let formattedCustomerPhone = customerPhone.trim();
        const hasValidCustomerPhone = formattedCustomerPhone && formattedCustomerPhone !== 'N/A';
        if (hasValidCustomerPhone && !formattedCustomerPhone.startsWith('+')) {
          if (formattedCustomerPhone.startsWith('0')) {
            formattedCustomerPhone = formattedCustomerPhone.substring(1);
          }
          formattedCustomerPhone = `+91${formattedCustomerPhone}`;
        }

        // A. Send user-facing SMS to the Customer
        if (hasValidCustomerPhone && formattedCustomerPhone.length >= 10) {
          try {
            const customerSmsBody = `Hi ${customerName}, your Shri Nandi Gana Oil order ${order.order_number} has been received! Total: Rs ${order.total_amount}. Thank you for shopping with us.`;
            await client.messages.create({
              body: customerSmsBody,
              from: process.env.TWILIO_PHONE_NUMBER,
              to: formattedCustomerPhone
            });
            console.log(`[Notification] Twilio SMS sent to Customer: ${formattedCustomerPhone}`);
          } catch (custSmsErr) {
            console.error('[Notification] Error sending customer SMS:', custSmsErr);
          }
        }

        // B. Send admin-facing SMS to the Business (+917892376987)
        const adminSmsBody = `Shri Nandi Alert: New Order ${order.order_number} by ${customerName}. Total: Rs ${order.total_amount}. Phone: ${customerPhone}. Items: ${textItems}`;
        await client.messages.create({
          body: adminSmsBody,
          from: process.env.TWILIO_PHONE_NUMBER,
          to: '+917892376987'
        });
        console.log('[Notification] Twilio SMS sent to Admin: +917892376987');

      } catch (smsErr) {
        console.error('[Notification] Error in Twilio SMS module:', smsErr);
      }
    }
  } catch (err) {
    console.error('[Notification] Fatal error in notifications:', err);
  }
}
