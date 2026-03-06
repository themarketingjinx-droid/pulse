// src/app/api/prices/route.ts
import { NextResponse } from 'next/server';

const COINS = 'bitcoin,ethereum,solana,binancecoin,avalanche-2,arbitrum,polkadot,chainlink,matic-network,near,sui,aptos';
const SYMBOLS: Record<string, string> = {
  bitcoin: 'BTC', ethereum: 'ETH', solana: 'SOL', binancecoin: 'BNB',
  'avalanche-2': 'AVAX', arbitrum: 'ARB', polkadot: 'DOT', chainlink: 'LINK',
  'matic-network': 'MATIC', near: 'NEAR', sui: 'SUI', aptos: 'APT',
};

export async function GET() {
  try {
    // CoinGecko free API — no key needed
    const res = await fetch(
      `https://api.coingecko.com/api/v3/simple/price?ids=${COINS}&vs_currencies=usd&include_24hr_change=true&include_market_cap=true`,
      { next: { revalidate: 60 } } // cache 60s
    );

    if (!res.ok) throw new Error('CoinGecko error');
    const data = await res.json();

    const prices = Object.entries(SYMBOLS)
      .filter(([id]) => data[id]?.usd)
      .map(([id, sym]) => ({
        sym,
        price: data[id].usd,
        change: data[id].usd_24h_change,
        marketCap: data[id].usd_market_cap,
      }));

    return NextResponse.json({ prices }, {
      headers: { 'Cache-Control': 's-maxage=60, stale-while-revalidate=30' },
    });
  } catch (e) {
    return NextResponse.json({ prices: [] }, { status: 200 });
  }
}
