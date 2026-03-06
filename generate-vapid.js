#!/usr/bin/env node
// scripts/generate-vapid.js
// Run once: node scripts/generate-vapid.js
// Paste the output into your .env.local and Vercel environment variables

const webpush = require('web-push');
const keys = webpush.generateVAPIDKeys();

console.log('\n✅ VAPID Keys generated — add these to .env.local and Vercel:\n');
console.log(`NEXT_PUBLIC_VAPID_PUBLIC_KEY=${keys.publicKey}`);
console.log(`VAPID_PRIVATE_KEY=${keys.privateKey}`);
console.log(`VAPID_EMAIL=mailto:your@email.com`);
console.log('\n');
