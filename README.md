# ⚡ Pulse — News Intelligence

Real-time crypto, DeFi, finance & tech news aggregator.  
Powered by Claude AI web search · Live prices via CoinGecko · Push notifications via Web Push

---

## 🚀 Deploy in 10 minutes

### Step 1 — Get your Anthropic API key
1. Go to https://console.anthropic.com
2. Click **API Keys** → **Create Key**
3. Copy it — you'll need it in Step 4

### Step 2 — Push to GitHub
```bash
# In your terminal
git init
git add .
git commit -m "Initial Pulse commit"
git branch -M main

# Create a new repo at github.com then:
git remote add origin https://github.com/YOUR_USERNAME/pulse-news.git
git push -u origin main
```

### Step 3 — Generate VAPID keys (for push notifications)
```bash
npm install
node scripts/generate-vapid.js
```
Copy the 3 lines it prints — you'll paste them into Vercel.

### Step 4 — Deploy to Vercel
1. Go to https://vercel.com/new
2. Click **Import Git Repository** → select your `pulse-news` repo
3. Click **Environment Variables** and add:

| Variable | Value |
|---|---|
| `ANTHROPIC_API_KEY` | your key from Step 1 |
| `NEXT_PUBLIC_VAPID_PUBLIC_KEY` | from Step 3 |
| `VAPID_PRIVATE_KEY` | from Step 3 |
| `VAPID_EMAIL` | `mailto:your@email.com` |

4. Click **Deploy** — done in ~60 seconds

### Step 5 — Enable notifications on your phone
1. Open your Vercel URL on your phone (e.g. `pulse-news.vercel.app`)
2. Tap the 🔔 bell icon in the top bar
3. Allow notifications when prompted
4. You're set — breaking news will push to your phone

---

## 📱 Install as a phone app (PWA)

**iPhone:** Open in Safari → Share → Add to Home Screen  
**Android:** Open in Chrome → Menu → Add to Home Screen

---

## 🛠 Local development

```bash
# 1. Copy env file
cp .env.example .env.local

# 2. Fill in your ANTHROPIC_API_KEY in .env.local

# 3. Generate VAPID keys
node scripts/generate-vapid.js
# Paste the output into .env.local

# 4. Run
npm install
npm run dev
# Opens at http://localhost:3000
```

---

## 📡 News Sources
- CoinDesk, CoinTelegraph, Decrypt, The Block
- DefiLlama, Web3/DeFi news
- Reuters Business, Finance & regulation
- TechCrunch, Hacker News
- All fetched via Claude AI live web search

## 💰 Prices
- BTC, ETH, SOL, BNB, AVAX, ARB, DOT, LINK, MATIC, NEAR, SUI, APT
- Live from CoinGecko (free, no key needed)
- Auto-refreshes every 60 seconds

## 🔔 Push Notifications
- Web Push API (works on Android Chrome, desktop Chrome/Firefox)
- iOS Safari 16.4+ supported
- Powered by VAPID + web-push library

---

## 🔑 Optional API keys (add to Vercel env vars)
| Platform | Variable | Get it at |
|---|---|---|
| CoinMarketCap | `NEXT_PUBLIC_CMC_API_KEY` | coinmarketcap.com/api |
| YouTube | `YOUTUBE_API_KEY` | console.cloud.google.com |
| Twitter/X | `TWITTER_BEARER_TOKEN` | developer.twitter.com |
