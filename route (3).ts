// src/app/api/push/notify/route.ts
import { NextRequest, NextResponse } from 'next/server';
import webpush from 'web-push';

webpush.setVapidDetails(
  process.env.VAPID_EMAIL || 'mailto:pulse@example.com',
  process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY || '',
  process.env.VAPID_PRIVATE_KEY || '',
);

// Simple in-memory store (replace with Vercel KV for persistence)
const subs: any[] = [];

export async function POST(req: NextRequest) {
  // Accept subscription
  const body = await req.json();

  if (body.type === 'subscribe') {
    subs.push(body.subscription);
    return NextResponse.json({ ok: true, total: subs.length });
  }

  if (body.type === 'notify') {
    const payload = JSON.stringify({
      title: body.title || 'Pulse News',
      body:  body.body  || 'New headlines available',
      url:   body.url   || '/',
      tag:   'pulse-breaking',
    });

    const results = await Promise.allSettled(
      subs.map(sub => webpush.sendNotification(sub, payload))
    );

    const sent = results.filter(r => r.status === 'fulfilled').length;
    return NextResponse.json({ ok: true, sent });
  }

  return NextResponse.json({ error: 'Unknown type' }, { status: 400 });
}
