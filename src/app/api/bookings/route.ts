import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { bookingSchema } from '@/lib/validations';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const validated = bookingSchema.parse(body);

    const supabase = await createClient();

    // Get user if logged in
    const {
      data: { user },
    } = await supabase.auth.getUser();

    const { data, error } = await supabase
      .from('bookings')
      .insert({
        user_id: user?.id || null,
        full_name: validated.fullName,
        phone: validated.phone,
        email: validated.email || null,
        booking_date: validated.bookingDate,
        booking_time: validated.bookingTime,
        seed_type: validated.seedType,
        quantity_kg: validated.quantityKg,
        address: validated.address || null,
        message: validated.message || null,
        status: 'pending',
      })
      .select()
      .single();

    if (error) {
      console.error('Booking error:', error);
      return NextResponse.json(
        { error: 'Failed to create booking' },
        { status: 500 }
      );
    }

    // Send notifications (non-blocking)
    try {
      await sendBookingNotifications(data);
    } catch (notifError) {
      console.error('Notification error:', notifError);
    }

    return NextResponse.json({ success: true, booking: data });
  } catch (error) {
    console.error('Booking validation error:', error);
    return NextResponse.json(
      { error: 'Invalid booking data' },
      { status: 400 }
    );
  }
}

async function sendBookingNotifications(booking: Record<string, unknown>) {
  const bookingNumber = booking.booking_number as string;
  const fullName = booking.full_name as string;
  const email = booking.email as string | null;
  const phone = booking.phone as string;
  const seedType = booking.seed_type as string;
  const quantityKg = booking.quantity_kg as number;
  const bookingDate = booking.booking_date as string;
  const bookingTime = booking.booking_time as string;

  // Send email if Resend is configured and email provided
  if (process.env.RESEND_API_KEY && email) {
    try {
      const { Resend } = await import('resend');
      const resend = new Resend(process.env.RESEND_API_KEY);
      await resend.emails.send({
        from: 'Shri Nandi Cold Press Oil <onboarding@resend.dev>',
        to: email,
        subject: `Booking Confirmed - ${bookingNumber}`,
        html: `
          <div style="font-family: Georgia, serif; max-width: 600px; margin: 0 auto; padding: 20px;">
            <div style="text-align: center; padding: 20px; background: #1a3c2a; color: #faf7f0; border-radius: 12px 12px 0 0;">
              <h1 style="margin: 0; font-size: 24px;">Shri Nandi Cold Press Oil</h1>
              <p style="margin: 5px 0 0; color: #c8a45e; font-size: 14px;">Pure • Traditional • Natural</p>
            </div>
            <div style="padding: 30px; background: #fff; border: 1px solid #e5e5e5;">
              <h2 style="color: #1a3c2a; margin-top: 0;">Booking Confirmation</h2>
              <p>Dear ${fullName},</p>
              <p>Your cold press booking has been received. Our team will review and confirm your appointment shortly.</p>
              <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
                <tr><td style="padding: 8px; border-bottom: 1px solid #eee; color: #666;">Booking Number</td><td style="padding: 8px; border-bottom: 1px solid #eee; font-weight: bold;">${bookingNumber}</td></tr>
                <tr><td style="padding: 8px; border-bottom: 1px solid #eee; color: #666;">Seed Type</td><td style="padding: 8px; border-bottom: 1px solid #eee;">${seedType}</td></tr>
                <tr><td style="padding: 8px; border-bottom: 1px solid #eee; color: #666;">Quantity</td><td style="padding: 8px; border-bottom: 1px solid #eee;">${quantityKg} kg</td></tr>
                <tr><td style="padding: 8px; border-bottom: 1px solid #eee; color: #666;">Date</td><td style="padding: 8px; border-bottom: 1px solid #eee;">${bookingDate}</td></tr>
                <tr><td style="padding: 8px; border-bottom: 1px solid #eee; color: #666;">Time</td><td style="padding: 8px; border-bottom: 1px solid #eee;">${bookingTime}</td></tr>
              </table>
              <p style="color: #666; font-size: 14px;">We will contact you to confirm your booking. For any queries, call us at +91 94491 65397.</p>
            </div>
            <div style="text-align: center; padding: 15px; background: #f5f0e8; border-radius: 0 0 12px 12px; font-size: 12px; color: #666;">
              <p>FSSAI License: 21222081000457</p>
              <p>Hombal, Gadag District, Karnataka - 582204</p>
            </div>
          </div>
        `,
      });
    } catch (emailErr) {
      console.error('Email notification error:', emailErr);
    }
  }

  // Send SMS if Twilio is configured
  if (
    process.env.TWILIO_ACCOUNT_SID &&
    process.env.TWILIO_AUTH_TOKEN &&
    process.env.TWILIO_PHONE_NUMBER
  ) {
    try {
      const twilio = await import('twilio');
      const client = twilio.default(
        process.env.TWILIO_ACCOUNT_SID,
        process.env.TWILIO_AUTH_TOKEN
      );
      await client.messages.create({
        body: `Shri Nandi Cold Press Oil: Your booking ${bookingNumber} for ${seedType} (${quantityKg}kg) on ${bookingDate} at ${bookingTime} has been received. We will confirm shortly. Call: 94491 65397`,
        from: process.env.TWILIO_PHONE_NUMBER,
        to: `+91${phone}`,
      });
    } catch (smsErr) {
      console.error('SMS notification error:', smsErr);
    }
  }
}

export async function GET() {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { data, error } = await supabase
      .from('bookings')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (error) {
      return NextResponse.json(
        { error: 'Failed to fetch bookings' },
        { status: 500 }
      );
    }

    return NextResponse.json({ bookings: data });
  } catch {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
