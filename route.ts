// src/app/api/news/route.ts
import { NextRequest, NextResponse } from 'next/server';

const QUERIES = [
  { query: 'Bitcoin Ethereum crypto prices news today',         cat: 'crypto',  source: 'Crypto News',   color: '#3B82F6' },
  { query: 'DeFi protocol TVL yield news today',               cat: 'defi',    source: 'DeFi News',     color: '#10B981' },
  { query: 'CoinDesk CoinTelegraph latest crypto headlines',    cat: 'crypto',  source: 'CoinDesk',      color: '#2563EB' },
  { query: 'stock market S&P finance economy news today',       cat: 'finance', source: 'Finance',       color: '#64748B' },
  { query: 'AI startup tech news today 2025',                   cat: 'tech',    source: 'Tech News',     color: '#059669' },
  { query: 'blockchain web3 funding venture capital news',      cat: 'crypto',  source: 'Web3',          color: '#8B5CF6' },
  { query: 'crypto regulation SEC CFTC policy news today',      cat: 'finance', source: 'Regulation',    color: '#475569' },
  { query: 'Solana Ethereum Layer2 altcoin news today',         cat: 'crypto',  source: 'Altcoins',      color: '#0EA5E9' },
];

async function fetchOneQuery(q: typeof QUERIES[0], apiKey: string) {
  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-api-key': apiKey, 'anthropic-version': '2023-06-01' },
    body: JSON.stringify({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 1024,
      tools: [{ type: 'web_search_20250305', name: 'web_search' }],
      system: `You are a news aggregator API. Search for news then return ONLY a valid JSON array — no markdown, no explanation.
Format exactly: [{"title":"...","summary":"...","url":"https://...","source":"...","timeAgo":"Xh ago"}]
Rules: 4-6 real articles, real URLs, summaries under 130 chars, realistic timeAgo values.`,
      messages: [{ role: 'user', content: `Search: ${q.query}. Return JSON array only.` }],
    }),
  });

  if (!res.ok) return [];
  const data = await res.json();
  const text = data.content?.find((b: any) => b.type === 'text')?.text || '';
  const match = text.replace(/```json\n?/g, '').replace(/```/g, '').match(/\[[\s\S]*\]/);
  if (!match) return [];

  try {
    return JSON.parse(match[0]).map((item: any, i: number) => ({
      id: `${q.cat}-${Date.now()}-${i}`,
      title: item.title || '',
      summary: item.summary || '',
      url: item.url || '#',
      source: item.source || q.source,
      cat: q.cat,
      color: q.color,
      ts: Date.now() - i * 600000,
      timeAgo: item.timeAgo || `${i + 1}h ago`,
    }));
  } catch { return []; }
}

export async function GET(req: NextRequest) {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) return NextResponse.json({ error: 'Missing ANTHROPIC_API_KEY' }, { status: 500 });

  const catParam = req.nextUrl.searchParams.get('cat') || 'all';
  const queries  = catParam === 'all' ? QUERIES : QUERIES.filter(q => q.cat === catParam);

  // Fetch all in parallel
  const results = await Promise.allSettled(queries.map(q => fetchOneQuery(q, apiKey)));
  const articles = results
    .flatMap(r => r.status === 'fulfilled' ? r.value : [])
    .filter((a: any) => a.title)
    .sort((a: any, b: any) => b.ts - a.ts);

  return NextResponse.json({ articles, fetchedAt: Date.now() }, {
    headers: { 'Cache-Control': 's-maxage=300, stale-while-revalidate=60' },
  });
}
