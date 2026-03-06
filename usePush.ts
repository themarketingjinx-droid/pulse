// src/lib/usePush.ts
'use client';
import { useState, useEffect, useCallback } from 'react';

const PUBLIC_KEY = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY || '';

function urlBase64ToUint8Array(base64String: string) {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const raw = window.atob(base64);
  return Uint8Array.from([...raw].map(c => c.charCodeAt(0)));
}

export type PushState = 'unsupported' | 'denied' | 'subscribed' | 'unsubscribed' | 'loading';

export function usePush() {
  const [state, setState] = useState<PushState>('loading');
  const [sub, setSub] = useState<PushSubscription | null>(null);

  useEffect(() => {
    if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
      setState('unsupported'); return;
    }
    if (Notification.permission === 'denied') {
      setState('denied'); return;
    }
    navigator.serviceWorker.ready.then(reg =>
      reg.pushManager.getSubscription().then(existing => {
        if (existing) { setSub(existing); setState('subscribed'); }
        else setState('unsubscribed');
      })
    );
  }, []);

  const subscribe = useCallback(async () => {
    if (!PUBLIC_KEY) { alert('VAPID key not set — see .env.example'); return; }
    setState('loading');
    try {
      const reg = await navigator.serviceWorker.ready;
      const subscription = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(PUBLIC_KEY),
      });
      await fetch('/api/push/notify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'subscribe', subscription }),
      });
      setSub(subscription);
      setState('subscribed');
    } catch (e) {
      setState(Notification.permission === 'denied' ? 'denied' : 'unsubscribed');
    }
  }, []);

  const unsubscribe = useCallback(async () => {
    if (!sub) return;
    await sub.unsubscribe();
    setSub(null);
    setState('unsubscribed');
  }, [sub]);

  return { state, subscribe, unsubscribe };
}
