import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, email, subject, message } = body;

    if (!name || !email || !message) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // ── Option 1: Resend API (preferred, add RESEND_API_KEY to .env.local) ──
    const resendKey = process.env.RESEND_API_KEY;
    const ownerEmail = process.env.OWNER_EMAIL ?? 'hello@void.dev';

    if (resendKey) {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: 'VOID OS Contact <onboarding@resend.dev>',
          to: ownerEmail,
          reply_to: email,
          subject: `[VOID OS] ${subject || 'New message'} — from ${name}`,
          html: `
            <div style="font-family:monospace;background:#030306;color:#e8e8f0;padding:32px;border-radius:8px;max-width:600px">
              <h2 style="color:#00D4FF;margin:0 0 24px">NEW TRANSMISSION</h2>
              <table style="width:100%;border-collapse:collapse">
                <tr><td style="color:#666;padding:6px 12px 6px 0;white-space:nowrap">FROM</td><td style="color:#e8e8f0">${name}</td></tr>
                <tr><td style="color:#666;padding:6px 12px 6px 0;white-space:nowrap">EMAIL</td><td style="color:#00D4FF">${email}</td></tr>
                <tr><td style="color:#666;padding:6px 12px 6px 0;white-space:nowrap">SUBJECT</td><td style="color:#e8e8f0">${subject}</td></tr>
              </table>
              <hr style="border:1px solid rgba(255,255,255,0.06);margin:20px 0">
              <div style="color:#aaa;font-size:12px;margin-bottom:8px">MESSAGE</div>
              <div style="color:#e8e8f0;line-height:1.75;white-space:pre-wrap">${message}</div>
            </div>
          `,
        }),
      });

      if (!res.ok) {
        const err = await res.text();
        console.error('Resend error:', err);
        return NextResponse.json({ error: 'Email delivery failed' }, { status: 500 });
      }

      return NextResponse.json({ ok: true });
    }

    // ── Option 2: Console log fallback (dev / no Resend key) ────────────────
    console.log('📨 VOID CONTACT FORM:', { name, email, subject, message });
    return NextResponse.json({ ok: true });

  } catch (error) {
    console.error('Contact API error:', error);
    return NextResponse.json({ error: 'Internal error' }, { status: 500 });
  }
}
