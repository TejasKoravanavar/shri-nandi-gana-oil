import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { newsletterSchema } from '@/lib/validations';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const validated = newsletterSchema.parse(body);

    const supabase = await createClient();

    const { error } = await supabase
      .from('newsletter_subscribers')
      .upsert(
        { email: validated.email, is_active: true },
        { onConflict: 'email' }
      );

    if (error) {
      console.error('Newsletter error:', error);
      return NextResponse.json(
        { error: 'Failed to subscribe' },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { error: 'Invalid email address' },
      { status: 400 }
    );
  }
}
