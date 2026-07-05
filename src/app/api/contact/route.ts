import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { contactSchema } from '@/lib/validations';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const validated = contactSchema.parse(body);

    const supabase = await createClient();

    const { error } = await supabase.from('contact_messages').insert({
      name: validated.name,
      email: validated.email,
      phone: validated.phone || null,
      subject: validated.subject,
      message: validated.message,
    });

    if (error) {
      console.error('Contact message error:', error);
      return NextResponse.json(
        { error: 'Failed to submit message' },
        { status: 500 }
      );
    }

    // Send confirmation email
    if (process.env.RESEND_API_KEY) {
      try {
        const { Resend } = await import('resend');
        const resend = new Resend(process.env.RESEND_API_KEY);
        await resend.emails.send({
          from: 'Shri Nandi Cold Press Oil <onboarding@resend.dev>',
          to: validated.email,
          subject: 'Thank you for contacting Shri Nandi Cold Press Oil',
          html: `
            <div style="font-family: Georgia, serif; max-width: 600px; margin: 0 auto;">
              <div style="text-align: center; padding: 20px; background: #1a3c2a; color: #faf7f0; border-radius: 12px 12px 0 0;">
                <h1 style="margin: 0;">Shri Nandi Cold Press Oil</h1>
                <p style="color: #c8a45e; margin: 5px 0 0;">Pure • Traditional • Natural</p>
              </div>
              <div style="padding: 30px; background: white;">
                <p>Dear ${validated.name},</p>
                <p>Thank you for reaching out to us. We have received your message and will get back to you within 24 hours.</p>
                <p style="color: #666;">Your message: "${validated.message}"</p>
                <p>Best regards,<br/>Shri Nandi Cold Press Oil<br/>Hombal, Gadag, Karnataka</p>
              </div>
            </div>
          `,
        });
      } catch (emailErr) {
        console.error('Contact email error:', emailErr);
      }
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { error: 'Invalid contact data' },
      { status: 400 }
    );
  }
}
