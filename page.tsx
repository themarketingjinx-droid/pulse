'use client';
import { useState, useEffect, useCallback, useRef } from 'react';
import { usePush } from '@/lib/usePush';

// ── Types ──────────────────────────────────────────────────
interface Article { id:string; title:string; summary:string; url:string; source:string; cat:string; color:string; ts:number; timeAgo:string; }
interface Price   { sym:string; price:number; change:number; }

const CATS = [
  { id:'all',     label:'All',     icon:'◈' },
  { id:'crypto',  label:'Crypto',  icon:'₿' },
  { id:'defi',    label:'DeFi',    icon:'⬡' },
  { id:'finance', label:'Finance', icon:'◇' },
  { id:'tech',    label:'Tech',    icon:'◻' },
];

function fmtPrice(n:number) {
  return n >= 1000 ? '$' + n.toLocaleString('en-US',{maximumFractionDigits:0}) : '$' + n.toFixed(n < 1 ? 4 : 2);
}

// ── Theme ─────────────────────────────────────────────────
function T(dark:boolean) {
  return {
    bg:       dark ? '#0C0E15'                    : '#EFF1F5',
    surf:     dark ? 'rgba(255,255,255,0.042)'    : 'rgba(255,255,255,0.78)',
    surfHv:   dark ? 'rgba(255,255,255,0.07)'     : 'rgba(255,255,255,0.97)',
    bdr:      dark ? 'rgba(255,255,255,0.075)'    : 'rgba(0,0,0,0.08)',
    bdrHv:    dark ? 'rgba(255,255,255,0.14)'     : 'rgba(0,0,0,0.15)',
    nav:      dark ? 'rgba(10,12,18,0.93)'        : 'rgba(255,255,255,0.93)',
    txt:      dark ? '#ECEAE5'                    : '#111318',
    mid:      dark ? 'rgba(236,234,229,0.55)'     : 'rgba(17,19,24,0.55)',
    dim:      dark ? 'rgba(236,234,229,0.3)'      : 'rgba(17,19,24,0.3)',
    inp:      dark ? 'rgba(255,255,255,0.06)'     : 'rgba(0,0,0,0.06)',
    tag:      dark ? 'rgba(255,255,255,0.08)'     : 'rgba(0,0,0,0.07)',
    acc:      dark ? '#4F80E2'                    : '#1D4ED8',
    accBg:    dark ? 'rgba(79,128,226,0.14)'      : 'rgba(29,78,216,0.1)',
    shadow:   dark ? '0 8px 32px rgba(0,0,0,0.5)': '0 4px 20px rgba(0,0,0,0.1)',
    ticker:   dark ? 'rgba(255,255,255,0.018)'    : 'rgba(0,0,0,0.02)',
  };
}

// ── Ticker ────────────────────────────────────────────────
function Ticker({ prices, dark }: { prices:Price[]; dark:boolean }) {
  const t = T(dark);
  const items = prices.length ? [...prices,...prices,...prices,...prices] : [];
  return (
    <div style={{overflow:'hidden',borderBottom:`1px solid ${t.bdr}`,background:t.ticker,padding:'6px 0'}}>
      <div style={{display:'inline-flex',animation:'ticker 50s linear infinite',whiteSpace:'nowrap'}}>
        {items.length ? items.map((p,i) => (
          <span key={i} style={{padding:'0 20px',fontSize:'11px',display:'inline-flex',alignItems:'center',gap:'5px',borderRight:`1px solid ${t.bdr}`,fontVariantNumeric:'tabular-nums'}}>
            <span style={{color:t.mid,fontWeight:600}}>{p.sym}</span>
            <span style={{color:t.txt}}>{fmtPrice(p.price)}</span>
            <span style={{color:p.change>=0?'#22C55E':'#EF4444',fontWeight:600}}>{p.change>=0?'+':''}{p.change?.toFixed(2)}%</span>
          </span>
        )) : Array(8).fill(null).map((_,i) => (
          <span key={i} style={{padding:'0 20px',fontSize:'11px',display:'inline-flex',alignItems:'center',gap:'5px',borderRight:`1px solid ${t.bdr}`,color:t.dim,animation:'shimmer 1.4s infinite',animationDelay:`${i*0.1}s`}}>
            ████ $██,███ +█.██%
          </span>
        ))}
      </div>
    </div>
  );
}

// ── Skeleton ──────────────────────────────────────────────
function Skeleton({ t }:{ t:ReturnType<typeof T> }) {
  return (
    <div style={{background:t.surf,border:`1px solid ${t.bdr}`,borderRadius:'12px',padding:'15px'}}>
      {[['40%','10px'],['85%','13px'],['60%','13px'],['100%','9px'],['70%','9px']].map(([w,h],i) => (
        <div key={i} style={{height:h,width:w,background:t.bdr,borderRadius:'4px',marginBottom:'8px',animation:`shimmer 1.4s ease ${i*0.1}s infinite`}}/>
      ))}
    </div>
  );
}

// ── Card ──────────────────────────────────────────────────
function Card({ a, t, saved, onSave }:{ a:Article; t:ReturnType<typeof T>; saved:boolean; onSave:(id:string)=>void }) {
  const [hov, setHov] = useState(false);
  return (
    <a href={a.url} target="_blank" rel="noopener noreferrer"
      style={{display:'block',background:hov?t.surfHv:t.surf,backdropFilter:'blur(20px)',WebkitBackdropFilter:'blur(20px)',border:`1px solid ${hov?t.bdrHv:t.bdr}`,borderRadius:'12px',padding:'15px',color:t.txt,textDecoration:'none',position:'relative',overflow:'hidden',transition:'all 0.18s ease',transform:hov?'translateY(-2px)':'translateY(0)',boxShadow:hov?t.shadow:'none'}}
      onMouseEnter={()=>setHov(true)} onMouseLeave={()=>setHov(false)}>
      <div style={{position:'absolute',top:0,left:0,right:0,height:'2px',background:a.color,opacity:hov?0.7:0.3,transition:'opacity 0.18s',borderRadius:'12px 12px 0 0'}}/>
      <div style={{display:'flex',alignItems:'center',gap:'5px',marginBottom:'8px',flexWrap:'wrap'}}>
        <span style={{fontSize:'9.5px',fontWeight:600,padding:'2px 7px',borderRadius:'5px',background:a.color+'1e',color:a.color,border:`1px solid ${a.color}2c`}}>{a.source}</span>
        <span style={{fontSize:'9.5px',padding:'2px 7px',borderRadius:'5px',background:t.tag,color:t.dim,textTransform:'capitalize'}}>{a.cat}</span>
        <span style={{marginLeft:'auto',fontSize:'10px',color:t.dim}}>{a.timeAgo}</span>
      </div>
      <div style={{fontSize:'13.5px',fontWeight:600,lineHeight:1.45,color:t.txt,marginBottom:'6px',fontFamily:"'Lora', serif"}}>{a.title}</div>
      {a.summary && <div style={{fontSize:'11.5px',lineHeight:1.65,color:t.mid,marginBottom:'11px',display:'-webkit-box',WebkitLineClamp:3,WebkitBoxOrient:'vertical',overflow:'hidden'}}>{a.summary}</div>}
      <div style={{display:'flex',alignItems:'center',justifyContent:'space-between'}}>
        <span style={{fontSize:'10.5px',color:t.acc,fontWeight:500,opacity:hov?1:0,transition:'opacity 0.15s'}}>Read article →</span>
        <button onClick={e=>{e.preventDefault();e.stopPropagation();onSave(a.id)}}
          style={{background:saved?t.accBg:'transparent',border:`1px solid ${saved?t.acc:t.bdr}`,color:saved?t.acc:t.dim,borderRadius:'6px',padding:'3px 9px',fontSize:'10px',fontWeight:500,cursor:'pointer',transition:'all 0.15s',fontFamily:"'Outfit', sans-serif"}}>
          {saved?'✓ Saved':'Save'}
        </button>
      </div>
    </a>
  );
}

// ── Notification Bell ─────────────────────────────────────
function NotifBell({ t }:{ t:ReturnType<typeof T> }) {
  const { state, subscribe, unsubscribe } = usePush();
  const label = state==='subscribed' ? '🔔' : state==='denied' ? '🔕' : state==='unsupported' ? '🔕' : '🔔';
  const title = state==='subscribed' ? 'Notifications ON — click to disable'
              : state==='denied'     ? 'Notifications blocked in browser settings'
              : state==='unsupported'? 'Push not supported on this browser'
              : 'Enable push notifications';
  return (
    <button onClick={()=> state==='subscribed' ? unsubscribe() : subscribe()} title={title}
      disabled={state==='denied'||state==='unsupported'||state==='loading'}
      style={{width:'32px',height:'32px',borderRadius:'8px',background:state==='subscribed'?t.accBg:t.surf,border:`1px solid ${state==='subscribed'?t.acc:t.bdr}`,display:'flex',alignItems:'center',justifyContent:'center',fontSize:'14px',cursor:state==='denied'?'not-allowed':'pointer',opacity:state==='loading'?0.5:1,transition:'all 0.15s'}}>
      {label}
    </button>
  );
}

// ── Main Page ─────────────────────────────────────────────
export default function Home() {
  const [dark, setDark]         = useState(true);
  const [articles, setArticles] = useState<Article[]>([]);
  const [prices, setPrices]     = useState<Price[]>([]);
  const [cat, setCat]           = useState('all');
  const [search, setSearch]     = useState('');
  const [view, setView]         = useState<'grid'|'list'>('grid');
  const [loading, setLoading]   = useState(true);
  const [loadedN, setLoadedN]   = useState(0);
  const [totalN, setTotalN]     = useState(8);
  const [saved, setSaved]       = useState(new Set<string>());
  const [updatedAt, setUpdatedAt] = useState<Date|null>(null);
  const t = T(dark);

  // Register service worker
  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(console.error);
    }
  }, []);

  const loadPrices = useCallback(async () => {
    try {
      const r = await fetch('/api/prices');
      const d = await r.json();
      if (d.prices?.length) setPrices(d.prices);
    } catch {}
  }, []);

  const loadNews = useCallback(async (category='all') => {
    setLoading(true); setArticles([]); setLoadedN(0);
    try {
      const r = await fetch(`/api/news?cat=${category}`);
      const d = await r.json();
      setArticles(d.articles || []);
      setLoadedN(d.articles?.length ? totalN : 0);
    } catch {}
    setLoading(false);
    setUpdatedAt(new Date());
  }, [totalN]);

  useEffect(() => { loadNews(cat); }, [cat]);
  useEffect(() => { loadPrices(); }, []);
  useEffect(() => {
    const t1 = setInterval(() => loadNews(cat), 10*60*1000);
    const t2 = setInterval(loadPrices, 60*1000);
    return () => { clearInterval(t1); clearInterval(t2); };
  }, [cat, loadNews, loadPrices]);

  const toggleSave = (id:string) => setSaved(prev => {const n=new Set(prev); n.has(id)?n.delete(id):n.add(id); return n;});

  const filtered = articles.filter(a =>
    (cat==='all'||a.cat===cat) &&
    (!search || a.title.toLowerCase().includes(search.toLowerCase()) || a.summary.toLowerCase().includes(search.toLowerCase()))
  );

  const counts = Object.fromEntries(CATS.map(c=>[c.id, c.id==='all'?articles.length:articles.filter(a=>a.cat===c.id).length]));

  function timeAgoStr(d:Date) {
    const m=Math.floor((Date.now()-d.getTime())/60000);
    if(m<1)return'just now'; if(m<60)return`${m}m ago`; return`${Math.floor(m/60)}h ago`;
  }

  return (
    <div style={{minHeight:'100vh',background:t.bg,fontFamily:"'Outfit', sans-serif",color:t.txt,transition:'background .25s,color .25s'}}>
      <style>{`
        @keyframes ticker  { from{transform:translateX(0)} to{transform:translateX(-50%)} }
        @keyframes fadeUp  { from{opacity:0;transform:translateY(9px)} to{opacity:1;transform:translateY(0)} }
        @keyframes spin    { to{transform:rotate(360deg)} }
        @keyframes shimmer { 0%,100%{opacity:.4} 50%{opacity:.85} }
        @keyframes pulse   { 0%,100%{opacity:1} 50%{opacity:.25} }
        *{box-sizing:border-box;margin:0;padding:0}
        ::-webkit-scrollbar{width:3px;height:3px}
        ::-webkit-scrollbar-thumb{background:rgba(128,128,128,0.2);border-radius:3px}
        input::placeholder{color:${t.dim}}
        @media(max-width:600px){
          .grid-feed{grid-template-columns:1fr !important}
          .logo-sub{display:none !important}
          .bar-right{display:none !important}
          .main-pad{padding:12px 12px 90px !important}
          .mnav{display:block !important}
          header{padding:0 12px !important}
          #cat-nav{padding:0 12px !important}
        }
      `}</style>

      <Ticker prices={prices} dark={dark} />

      {/* HEADER */}
      <header style={{position:'sticky',top:0,zIndex:200,height:'56px',padding:'0 18px',display:'flex',alignItems:'center',gap:'10px',background:t.nav,backdropFilter:'blur(28px) saturate(180%)',WebkitBackdropFilter:'blur(28px) saturate(180%)',borderBottom:`1px solid ${t.bdr}`}}>
        <div style={{display:'flex',alignItems:'center',gap:'8px',flexShrink:0}}>
          <div style={{width:'26px',height:'26px',borderRadius:'7px',background:t.accBg,display:'flex',alignItems:'center',justifyContent:'center'}}>
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M1 9.5L4.5 5.5L8 10L10.5 7.5" stroke={t.acc} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/>
              <circle cx="12.5" cy="7.5" r="1.5" fill={t.acc}/>
            </svg>
          </div>
          <div>
            <div style={{fontFamily:"'Lora', serif",fontSize:'16px',fontWeight:700,color:t.txt,lineHeight:1.1}}>Pulse</div>
            <div className="logo-sub" style={{fontSize:'8.5px',color:t.dim,letterSpacing:'.12em',textTransform:'uppercase'}}>News Intelligence</div>
          </div>
        </div>

        <div style={{flex:1,maxWidth:'340px',marginLeft:'auto',display:'flex',alignItems:'center',gap:'7px',background:t.inp,border:`1px solid ${t.bdr}`,borderRadius:'9px',padding:'0 11px',transition:'border-color .15s'}}>
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><circle cx="5" cy="5" r="3.5" stroke={t.dim} strokeWidth="1.4"/><path d="M8 8L11 11" stroke={t.dim} strokeWidth="1.4" strokeLinecap="round"/></svg>
          <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search headlines…"
            style={{flex:1,background:'transparent',border:'none',color:t.txt,fontSize:'13px',outline:'none',padding:'9px 0',fontFamily:"'Outfit', sans-serif",minWidth:0}}/>
          {search && <button onClick={()=>setSearch('')} style={{background:'none',border:'none',color:t.dim,fontSize:'15px',lineHeight:1,padding:0,cursor:'pointer'}}>×</button>}
        </div>

        <div style={{display:'flex',gap:'6px',alignItems:'center'}}>
          <NotifBell t={t} />
          <button onClick={()=>loadNews(cat)} title="Refresh"
            style={{width:'32px',height:'32px',borderRadius:'8px',background:t.surf,border:`1px solid ${t.bdr}`,display:'flex',alignItems:'center',justifyContent:'center',color:t.mid,cursor:'pointer'}}>
            <svg width="13" height="13" viewBox="0 0 13 13" fill="none" style={{animation:loading?'spin .9s linear infinite':'none'}}>
              <path d="M12 6.5A5.5 5.5 0 1 1 6.5 1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
              <path d="M6.5 1L9 3.5L4 3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
          <button onClick={()=>setView(v=>v==='grid'?'list':'grid')} style={{width:'32px',height:'32px',borderRadius:'8px',background:t.surf,border:`1px solid ${t.bdr}`,display:'flex',alignItems:'center',justifyContent:'center',color:t.mid,fontSize:'13px',cursor:'pointer'}}>
            {view==='grid'?'☰':'⊞'}
          </button>
          <button onClick={()=>setDark(d=>!d)} style={{width:'32px',height:'32px',borderRadius:'8px',background:t.surf,border:`1px solid ${t.bdr}`,display:'flex',alignItems:'center',justifyContent:'center',fontSize:'14px',cursor:'pointer'}}>
            {dark?'☀️':'🌙'}
          </button>
        </div>
      </header>

      {/* CATEGORY NAV */}
      <div id="cat-nav" style={{background:t.nav,backdropFilter:'blur(24px)',WebkitBackdropFilter:'blur(24px)',borderBottom:`1px solid ${t.bdr}`,display:'flex',alignItems:'center',padding:'0 18px',overflowX:'auto',WebkitOverflowScrolling:'touch',position:'sticky',top:'56px',zIndex:190}}>
        {CATS.map(c => (
          <button key={c.id} onClick={()=>setCat(c.id)}
            style={{padding:'10px 13px',background:'transparent',border:'none',borderBottom:`2px solid ${cat===c.id?t.acc:'transparent'}`,color:cat===c.id?t.acc:t.mid,fontSize:'12.5px',fontWeight:cat===c.id?600:400,cursor:'pointer',display:'inline-flex',alignItems:'center',gap:'5px',whiteSpace:'nowrap',flexShrink:0,fontFamily:"'Outfit', sans-serif",transition:'all .15s'}}>
            {c.icon} {c.label}
            <span style={{fontSize:'9.5px',padding:'1px 5px',borderRadius:'10px',background:cat===c.id?t.accBg:t.tag,color:cat===c.id?t.acc:t.dim}}>{counts[c.id]||0}</span>
          </button>
        ))}
        <div className="bar-right" style={{marginLeft:'auto',display:'flex',alignItems:'center',gap:'8px',paddingLeft:'10px',flexShrink:0}}>
          {loading && <span style={{fontSize:'10.5px',color:t.acc,display:'flex',alignItems:'center',gap:'4px'}}><span style={{width:'5px',height:'5px',borderRadius:'50%',background:t.acc,display:'inline-block',animation:'pulse 1.2s infinite'}}/>Fetching…</span>}
          {updatedAt && !loading && <span style={{fontSize:'10.5px',color:t.dim}}>Updated {timeAgoStr(updatedAt)}</span>}
        </div>
      </div>

      {/* FEED */}
      <main className="main-pad" style={{padding:'18px 20px 40px'}}>
        <div style={{marginBottom:'14px'}}>
          <div style={{fontFamily:"'Lora', serif",fontSize:'18px',fontWeight:700,color:t.txt}}>{CATS.find(c=>c.id===cat)?.label} Headlines</div>
          <div style={{fontSize:'11px',color:t.dim,marginTop:'2px'}}>
            {loading&&!articles.length ? 'Fetching live news…' : `${filtered.length} articles · live AI search`}
          </div>
        </div>

        {/* Skeletons */}
        {loading && !articles.length && (
          <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(290px,1fr))',gap:'11px'}}>
            {Array(8).fill(0).map((_,i) => <Skeleton key={i} t={t}/>)}
          </div>
        )}

        {/* Articles */}
        {filtered.length > 0 && (
          <div className="grid-feed" style={{display:view==='grid'?'grid':'flex',gridTemplateColumns:'repeat(auto-fill,minmax(290px,1fr))',flexDirection:'column',gap:'11px'}}>
            {filtered.map((a,i) => (
              <div key={a.id} style={{animation:`fadeUp .3s ease ${Math.min(i*0.02,0.4).toFixed(2)}s both`}}>
                <Card a={a} t={t} saved={saved.has(a.id)} onSave={toggleSave}/>
              </div>
            ))}
          </div>
        )}

        {!loading && filtered.length===0 && articles.length>0 && (
          <div style={{display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',minHeight:'40vh',gap:'10px',opacity:.45}}>
            <div style={{fontSize:'32px'}}>◈</div>
            <div style={{fontSize:'14px',color:t.mid}}>No results</div>
            <div style={{fontSize:'12px',color:t.dim}}>Try a different search or category</div>
          </div>
        )}
      </main>

      {/* MOBILE BOTTOM NAV */}
      <div className="mnav" style={{display:'none',position:'fixed',bottom:0,left:0,right:0,zIndex:300,background:t.nav,backdropFilter:'blur(28px)',WebkitBackdropFilter:'blur(28px)',borderTop:`1px solid ${t.bdr}`,padding:'6px 0 env(safe-area-inset-bottom,6px)'}}>
        <div style={{display:'flex',justifyContent:'space-around'}}>
          {CATS.slice(0,4).map(c => (
            <button key={c.id} onClick={()=>setCat(c.id)}
              style={{display:'flex',flexDirection:'column',alignItems:'center',gap:'2px',padding:'5px 14px',background:'transparent',border:'none',color:cat===c.id?t.acc:t.dim,fontSize:'9.5px',fontWeight:500,fontFamily:"'Outfit', sans-serif",cursor:'pointer',transition:'color .15s'}}>
              <span style={{fontSize:'18px',lineHeight:1}}>{c.icon}</span>{c.label}
            </button>
          ))}
          <button onClick={()=>setDark(d=>!d)}
            style={{display:'flex',flexDirection:'column',alignItems:'center',gap:'2px',padding:'5px 14px',background:'transparent',border:'none',color:t.dim,fontSize:'9.5px',fontWeight:500,fontFamily:"'Outfit', sans-serif",cursor:'pointer'}}>
            <span style={{fontSize:'18px',lineHeight:1}}>{dark?'☀️':'🌙'}</span>Theme
          </button>
        </div>
      </div>
    </div>
  );
}
