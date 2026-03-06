// src/app/api/push/subscribe/route.ts
import { NextRequest, NextResponse } from 'next/server';

// In production use a DB (Vercel KV, Supabase, etc.)
// For now we store in-memory (resets on redeploy — swap for Vercel KV easily)
const subscriptions = new Map<string, PushSubscription>();

export async function POST(req: NextRequest) {
  try {
    const sub = await req.json();
    const key = sub.endpoint;
    subscriptions.set(key, sub);
    console.log(`✅ Push subscription saved. Total: ${subscriptions.size}`);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: 'Invalid subscription' }, { status: 400 });
  }
}

export async function DELETE(req: NextRequest) {
  const { endpoint } = await req.json();
  subscriptions.delete(endpoint);
  return NextResponse.json({ ok: true });
}

// Export for use by notify route
export { subscriptions };
