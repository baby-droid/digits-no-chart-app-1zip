'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useDerivWSContext } from '@/components/custom/deriv-ws-provider';

const ALL_MARKETS = [
  { value: 'R_10',    label: 'Vol 10',       short: 'V10'  },
  { value: 'R_25',    label: 'Vol 25',       short: 'V25'  },
  { value: 'R_50',    label: 'Vol 50',       short: 'V50'  },
  { value: 'R_75',    label: 'Vol 75',       short: 'V75'  },
  { value: 'R_100',   label: 'Vol 100',      short: 'V100' },
  { value: '1HZ10V',  label: 'Vol 10 (1s)',  short: 'V10s' },
  { value: '1HZ25V',  label: 'Vol 25 (1s)',  short: 'V25s' },
  { value: '1HZ50V',  label: 'Vol 50 (1s)',  short: 'V50s' },
  { value: '1HZ75V',  label: 'Vol 75 (1s)',  short: 'V75s' },
  { value: '1HZ100V', label: 'Vol 100 (1s)', short: 'V100s'},
];

interface Signal {
  type: 'MATCHES' | 'DIFFERS' | 'OVER' | 'UNDER' | 'EVEN' | 'ODD' | 'RISE' | 'FALL';
  digit?: number;
  barrier?: number;
  confidence: number;
  reason: string;
  strategy: string;
}

interface MarketAnalysis {
  symbol: string;
  label: string;
  short: string;
  ticks: number[];
  prices: number[];
  signals: Signal[];
  lastDigit: number | null;
  percentages: number[];
}

function extractDigit(price: number): number {
  return parseInt(price.toFixed(3).slice(-1), 10);
}

function analyzeMarket(ticks: number[], prices: number[]): Signal[] {
  if (ticks.length < 20) return [];
  const signals: Signal[] = [];
  const recent = ticks.slice(-100);
  const recentPrices = prices.slice(-10);

  // 1. DIGIT STARVATION (15–30 ticks absent → MATCHES)
  for (let d = 0; d <= 9; d++) {
    let absent = 0;
    for (let i = recent.length - 1; i >= 0; i--) {
      if (recent[i] === d) break;
      absent++;
    }
    if (absent >= 15 && absent <= 30) {
      signals.push({
        type: 'MATCHES', digit: d,
        confidence: Math.round(Math.min(88, 55 + absent * 1.4)),
        reason: `Digit ${d} absent ${absent} ticks — starvation pressure builds`,
        strategy: 'Digit Starvation',
      });
    }
  }

  // 2. DOUBLE ECHO (XX pattern → MATCHES X)
  if (recent.length >= 2) {
    const last = recent[recent.length - 1];
    const prev = recent[recent.length - 2];
    if (last === prev) {
      signals.push({
        type: 'MATCHES', digit: last,
        confidence: 63,
        reason: `Double Echo ${last}${last} detected — revisit expected`,
        strategy: 'Double Echo',
      });
    }
  }

  // 3. TRIPLE REPETITION CONTINUATION
  if (recent.length >= 3) {
    const a = recent[recent.length - 1];
    const b = recent[recent.length - 2];
    const c = recent[recent.length - 3];
    if (a === b && b === c) {
      signals.push({
        type: 'MATCHES', digit: a,
        confidence: 58,
        reason: `Triple ${a}${a}${a} — burst momentum may continue`,
        strategy: 'Triple Repetition',
      });
    }
  }

  // 4. COMPRESSION RELEASE (3 digits dominate, missing ones may appear)
  const counts = Array.from({ length: 10 }, (_, d) => recent.filter((t) => t === d).length);
  const sorted = counts.map((c, d) => ({ d, c })).sort((a, b) => b.c - a.c);
  const top3Sum = sorted.slice(0, 3).reduce((s, x) => s + x.c, 0);
  if (top3Sum / recent.length > 0.55) {
    sorted.slice(3).filter(({ c }) => c === 0).slice(0, 2).forEach(({ d }) => {
      signals.push({
        type: 'MATCHES', digit: d,
        confidence: 70,
        reason: `Compression: ${sorted.slice(0,3).map(x=>x.d).join('/')} dominate — digit ${d} release`,
        strategy: 'Compression Release',
      });
    });
  }

  // 5. EVEN / ODD DOMINANCE (imbalance correction)
  const last20 = recent.slice(-20);
  const evenCnt = last20.filter((t) => t % 2 === 0).length;
  const oddCnt = 20 - evenCnt;
  if (evenCnt >= 14) {
    signals.push({ type: 'ODD', confidence: 68, reason: `Even dominance ${evenCnt}/20 — ODD correction incoming`, strategy: 'Even/Odd Imbalance' });
  } else if (oddCnt >= 14) {
    signals.push({ type: 'EVEN', confidence: 68, reason: `Odd dominance ${oddCnt}/20 — EVEN correction incoming`, strategy: 'Even/Odd Imbalance' });
  }

  // 6. OVER/UNDER THRESHOLD (PDF digit % logic)
  const pcts = counts.map((c) => (c / recent.length) * 100);
  if (pcts[9] < 10 && pcts[0] > 10) {
    signals.push({ type: 'UNDER', barrier: 9, confidence: 72, reason: `Digit 9 at ${pcts[9].toFixed(1)}% < 10% — Under 9 condition met`, strategy: 'Under 9 Shield' });
  }
  if (pcts[8] < 10 && pcts[9] < 10 && pcts[7] >= 10.3) {
    signals.push({ type: 'UNDER', barrier: 8, confidence: 74, reason: `8+9 below 10%, digit 7 at ${pcts[7].toFixed(1)}% shield — Under 8`, strategy: 'Under 8 Shield' });
  }
  [3, 4, 1].forEach((d) => {
    if (pcts[d] < 9 && pcts.some((p, i) => i >= 5 && p > 11)) {
      signals.push({ type: 'OVER', barrier: d, confidence: 66, reason: `Digit ${d} at ${pcts[d].toFixed(1)}% — strong Over entry point`, strategy: 'Strong Over' });
    }
  });

  // 7. MOMENTUM (High/Low Tick — 4+ consecutive same direction)
  if (recentPrices.length >= 5) {
    let ups = 0; let downs = 0;
    for (let i = 1; i < recentPrices.length; i++) {
      if (recentPrices[i] > recentPrices[i - 1]) ups++;
      else if (recentPrices[i] < recentPrices[i - 1]) downs++;
    }
    if (ups >= 4) signals.push({ type: 'RISE', confidence: 71, reason: `${ups} consecutive up-moves — momentum continuation`, strategy: 'Micro Momentum' });
    else if (downs >= 4) signals.push({ type: 'FALL', confidence: 71, reason: `${downs} consecutive down-moves — bearish continuation`, strategy: 'Micro Momentum' });
    if (ups >= 6) signals.push({ type: 'FALL', confidence: 65, reason: `${ups} up-moves — exhaustion reversal expected`, strategy: 'Exhaustion Reversal' });
    if (downs >= 6) signals.push({ type: 'RISE', confidence: 65, reason: `${downs} down-moves — exhaustion reversal expected`, strategy: 'Exhaustion Reversal' });
  }

  return signals.sort((a, b) => b.confidence - a.confidence).slice(0, 6);
}

const TYPE_COLOR: Record<string, string> = {
  MATCHES: '#00c896', DIFFERS: '#6366f1', OVER: '#3b82f6',
  UNDER: '#f97316', EVEN: '#a855f7', ODD: '#eab308',
  RISE: '#10b981', FALL: '#ef4444',
};
const TYPE_ICON: Record<string, string> = {
  MATCHES: '🎯', DIFFERS: '↔', OVER: '🔼', UNDER: '🔽',
  EVEN: '⚖', ODD: '🎲', RISE: '📈', FALL: '📉',
};

export default function AnalysisPage() {
  const { ws, isConnected } = useDerivWSContext();
  const [markets, setMarkets] = useState<Map<string, MarketAnalysis>>(new Map());
  const [scanning, setScanning] = useState(false);
  const [selectedMarket, setSelectedMarket] = useState<string | null>(null);
  const [scanCount, setScanCount] = useState(0);
  const unsubscribersRef = useRef<Array<() => void>>([]);
  const tickDataRef = useRef<Map<string, { ticks: number[]; prices: number[] }>>(new Map());

  const buildInitialMap = useCallback(() => {
    const m = new Map<string, MarketAnalysis>();
    ALL_MARKETS.forEach((mkt) => {
      m.set(mkt.value, {
        symbol: mkt.value, label: mkt.label, short: mkt.short,
        ticks: [], prices: [], signals: [], lastDigit: null,
        percentages: Array(10).fill(0),
      });
    });
    return m;
  }, []);

  const startScan = useCallback(() => {
    if (!ws || !isConnected || scanning) return;
    setScanning(true);
    setMarkets(buildInitialMap());
    tickDataRef.current = new Map(ALL_MARKETS.map((m) => [m.value, { ticks: [], prices: [] }]));

    ALL_MARKETS.forEach((mkt) => {
      ws.subscribe({ ticks: mkt.value }, (rawData) => {
        const data = rawData as Record<string, unknown>;
        if (data.msg_type !== 'tick' || !data.tick) return;
        const tick = data.tick as Record<string, unknown>;
        const price = tick.quote as number;
        const digit = extractDigit(price);
        const sym = mkt.value;

        const prev = tickDataRef.current.get(sym) ?? { ticks: [], prices: [] };
        const newTicks = [...prev.ticks, digit].slice(-200);
        const newPrices = [...prev.prices, price].slice(-50);
        tickDataRef.current.set(sym, { ticks: newTicks, prices: newPrices });

        const signals = analyzeMarket(newTicks, newPrices);
        const cnt = Array.from({ length: 10 }, (_, d) => newTicks.filter((t) => t === d).length);
        const total = newTicks.length || 1;
        const percentages = cnt.map((c) => (c / total) * 100);

        setMarkets((prev) => {
          const next = new Map(prev);
          const existing = next.get(sym);
          if (existing) {
            next.set(sym, { ...existing, ticks: newTicks, prices: newPrices, signals, lastDigit: digit, percentages });
          }
          return next;
        });
        setScanCount((c) => c + 1);
      }).then(({ unsubscribe }) => {
        unsubscribersRef.current.push(unsubscribe);
      }).catch(() => {});
    });
  }, [ws, isConnected, scanning, buildInitialMap]);

  const stopScan = useCallback(() => {
    setScanning(false);
    unsubscribersRef.current.forEach((u) => { try { u(); } catch {} });
    unsubscribersRef.current = [];
  }, []);

  useEffect(() => {
    return () => {
      unsubscribersRef.current.forEach((u) => { try { u(); } catch {} });
    };
  }, []);

  const allSignals = Array.from(markets.values())
    .flatMap((m) => m.signals.map((s) => ({ ...s, symbol: m.label, short: m.short })))
    .sort((a, b) => b.confidence - a.confidence)
    .slice(0, 20);

  const selectedData = selectedMarket ? markets.get(selectedMarket) : null;

  return (
    <div className="min-h-screen p-4" style={{ background: '#030712' }}>
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center gap-3 mb-5">
          <span className="text-2xl">🧠</span>
          <div>
            <h1 className="text-white font-bold tracking-wider">AI ANALYSIS ENGINE</h1>
            <p className="text-gray-500 text-xs tracking-widest">Scans all 10 markets · Matches · Over/Under · Even/Odd · Momentum</p>
          </div>
          <div className="ml-auto flex items-center gap-3">
            {scanning && (
              <div className="flex items-center gap-2 text-xs text-[#00c896]">
                <div className="w-2 h-2 rounded-full bg-[#00c896] animate-pulse" />
                {scanCount} ticks scanned
              </div>
            )}
            <button
              onClick={scanning ? stopScan : startScan}
              disabled={!isConnected}
              className="px-4 py-2 rounded-lg font-bold text-sm"
              style={{
                background: scanning ? 'rgba(220,38,38,0.15)' : isConnected ? 'linear-gradient(135deg,#00c896,#00a87e)' : 'rgba(255,255,255,0.05)',
                color: scanning ? '#ef4444' : isConnected ? '#000' : '#4b5563',
                border: `1px solid ${scanning ? '#dc2626' : isConnected ? '#00c896' : 'rgba(255,255,255,0.1)'}`,
                cursor: isConnected ? 'pointer' : 'not-allowed',
              }}
            >
              {scanning ? '⏹ Stop Scan' : '🔍 Start AI Scan'}
            </button>
          </div>
        </div>

        {!scanning && allSignals.length === 0 && (
          <div className="rounded-xl p-8 text-center mb-5" style={{ background: '#0d1117', border: '1px solid rgba(0,200,150,0.12)' }}>
            <div className="text-5xl mb-4">🧠</div>
            <p className="text-white font-bold text-lg mb-2">AI Market Scanner</p>
            <p className="text-gray-500 text-sm mb-6">Monitors all 10 markets in real-time and generates trade signals using professional logic</p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 max-w-2xl mx-auto mb-6 text-left">
              {[
                { icon: '🎯', title: 'Matches AI', desc: 'Starvation (15–25 absent), Double Echo, Compression Release, Triple continuation' },
                { icon: '🔼', title: 'Over/Under AI', desc: 'Digit % thresholds, Under 8/9 shield strategy, strong Over entries (1,3,4)' },
                { icon: '⚖', title: 'Even/Odd AI', desc: 'Imbalance detection — flags correction when one side dominates 14+/20 ticks' },
                { icon: '📈', title: 'Momentum AI', desc: 'Micro-momentum continuation, exhaustion reversal (6+ same direction)' },
              ].map((s) => (
                <div key={s.title} className="rounded-lg p-3" style={{ background: 'rgba(0,200,150,0.05)', border: '1px solid rgba(0,200,150,0.1)' }}>
                  <p className="text-xl mb-1">{s.icon}</p>
                  <p className="text-[#00c896] font-bold text-xs mb-1">{s.title}</p>
                  <p className="text-gray-500 text-[10px]">{s.desc}</p>
                </div>
              ))}
            </div>
            <button
              onClick={startScan}
              disabled={!isConnected}
              className="px-10 py-3 rounded-xl font-bold text-sm"
              style={{ background: isConnected ? 'linear-gradient(135deg,#00c896,#00a87e)' : 'rgba(255,255,255,0.05)', color: isConnected ? '#000' : '#4b5563', cursor: isConnected ? 'pointer' : 'not-allowed' }}
            >
              {isConnected ? '🔍 Launch AI Scanner' : '⚠ Connect to Deriv first'}
            </button>
          </div>
        )}

        {(scanning || allSignals.length > 0) && (
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
            <div className="xl:col-span-2 space-y-4">

              <div className="rounded-xl p-4" style={{ background: '#0d1117', border: '1px solid rgba(0,200,150,0.15)' }}>
                <p className="text-gray-400 text-xs tracking-widest mb-3 font-semibold">🔥 LIVE SIGNALS — ALL MARKETS</p>
                {allSignals.length === 0 && (
                  <div className="text-center py-8">
                    <div className="w-6 h-6 border-2 border-[#00c896] border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                    <p className="text-gray-500 text-xs">Collecting ticks… signals appear after 20+ ticks per market</p>
                  </div>
                )}
                <div className="space-y-2">
                  {allSignals.map((sig, i) => {
                    const color = TYPE_COLOR[sig.type] || '#6b7280';
                    return (
                      <div key={i} className="flex items-center gap-3 rounded-lg px-4 py-2.5" style={{ background: 'rgba(255,255,255,0.02)', border: `1px solid ${color}18` }}>
                        <span className="text-base w-5 text-center">{TYPE_ICON[sig.type]}</span>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-1.5 mb-0.5 flex-wrap">
                            <span className="text-xs font-bold" style={{ color }}>
                              {sig.type}{sig.digit !== undefined ? ` ${sig.digit}` : ''}{sig.barrier !== undefined ? ` ${sig.barrier}` : ''}
                            </span>
                            <span className="text-gray-700 text-[10px]">·</span>
                            <span className="text-gray-400 text-[10px]">{sig.symbol}</span>
                            <span className="text-gray-700 text-[10px]">·</span>
                            <span className="text-gray-600 text-[10px]">{sig.strategy}</span>
                          </div>
                          <p className="text-gray-500 text-[10px] truncate">{sig.reason}</p>
                        </div>
                        <div className="flex items-center gap-2 flex-shrink-0">
                          <div className="w-14 h-1.5 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.05)' }}>
                            <div className="h-full rounded-full" style={{ width: `${sig.confidence}%`, background: color }} />
                          </div>
                          <span className="text-xs font-black w-9 text-right" style={{ color }}>{sig.confidence}%</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-xl p-4" style={{ background: '#0d1117', border: '1px solid rgba(0,200,150,0.15)' }}>
                <p className="text-gray-400 text-xs tracking-widest mb-3 font-semibold">📊 MARKET GRID — Click to inspect</p>
                <div className="grid grid-cols-5 gap-2">
                  {ALL_MARKETS.map((mkt) => {
                    const data = markets.get(mkt.value);
                    const sigCount = data?.signals.length ?? 0;
                    const topSig = data?.signals[0];
                    const isSelected = selectedMarket === mkt.value;
                    const color = topSig ? TYPE_COLOR[topSig.type] : '#6b7280';
                    return (
                      <button
                        key={mkt.value}
                        onClick={() => setSelectedMarket(isSelected ? null : mkt.value)}
                        className="rounded-lg p-2.5 text-center transition-all"
                        style={{
                          background: isSelected ? 'rgba(0,200,150,0.1)' : 'rgba(255,255,255,0.03)',
                          border: `1px solid ${isSelected ? '#00c896' : sigCount > 0 ? `${color}30` : 'rgba(255,255,255,0.06)'}`,
                        }}
                      >
                        <p className="text-white text-[11px] font-bold mb-0.5">{mkt.short}</p>
                        <p className="text-gray-600 text-[9px] mb-1">{data?.ticks.length ?? 0}t</p>
                        {data?.lastDigit !== null && data?.lastDigit !== undefined && (
                          <p className="font-black text-xl leading-none mb-1" style={{ color: isSelected ? '#00c896' : '#9ca3af' }}>{data.lastDigit}</p>
                        )}
                        {sigCount > 0 && topSig && (
                          <span className="text-[9px] font-bold px-1 py-0.5 rounded" style={{ background: `${color}20`, color }}>
                            {TYPE_ICON[topSig.type]}{topSig.type}{topSig.digit !== undefined ? ` ${topSig.digit}` : ''}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="space-y-4">
              {selectedData ? (
                <div className="rounded-xl p-4" style={{ background: '#0d1117', border: '1px solid rgba(0,200,150,0.2)' }}>
                  <p className="text-[#00c896] text-xs tracking-widest mb-3 font-bold">🔍 {selectedData.label} — DEEP ANALYSIS</p>
                  <div className="grid grid-cols-5 gap-1 mb-4">
                    {selectedData.percentages.map((p, d) => {
                      const isLast = selectedData.lastDigit === d;
                      const max = Math.max(...selectedData.percentages);
                      const min = Math.min(...selectedData.percentages.filter(x => x > 0));
                      const color = p === max ? '#00c896' : p === min && p > 0 ? '#ef4444' : '#6b7280';
                      return (
                        <div key={d} className="flex flex-col items-center rounded-lg py-2" style={{ background: isLast ? `${color}20` : 'rgba(255,255,255,0.03)', border: `1px solid ${isLast ? color : 'rgba(255,255,255,0.06)'}` }}>
                          <span className="font-black text-sm" style={{ color }}>{d}</span>
                          <span className="text-[9px] font-bold" style={{ color }}>{p.toFixed(1)}%</span>
                        </div>
                      );
                    })}
                  </div>
                  <p className="text-gray-500 text-xs mb-2 font-bold tracking-widest">SIGNALS</p>
                  {selectedData.signals.length === 0 ? (
                    <p className="text-gray-600 text-xs text-center py-4">Collecting data…</p>
                  ) : (
                    <div className="space-y-2">
                      {selectedData.signals.map((sig, i) => {
                        const color = TYPE_COLOR[sig.type] || '#6b7280';
                        return (
                          <div key={i} className="rounded-lg p-3" style={{ background: `${color}08`, border: `1px solid ${color}25` }}>
                            <div className="flex items-center justify-between mb-1">
                              <span className="text-xs font-bold" style={{ color }}>
                                {TYPE_ICON[sig.type]} {sig.type}{sig.digit !== undefined ? ` ${sig.digit}` : ''}{sig.barrier !== undefined ? ` ${sig.barrier}` : ''}
                              </span>
                              <span className="text-xs font-black" style={{ color }}>{sig.confidence}%</span>
                            </div>
                            <p className="text-gray-500 text-[10px]">{sig.reason}</p>
                            <p className="text-gray-700 text-[9px] mt-0.5">{sig.strategy}</p>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              ) : (
                <div className="rounded-xl p-4" style={{ background: '#0d1117', border: '1px solid rgba(0,200,150,0.12)' }}>
                  <p className="text-gray-400 text-xs tracking-widest mb-3 font-bold">📖 STRATEGY LEGEND</p>
                  <div className="space-y-3">
                    {[
                      { type: 'MATCHES', icon: '🎯', desc: 'Starvation, Echo, Compression' },
                      { type: 'OVER',    icon: '🔼', desc: 'Above % threshold + shield' },
                      { type: 'UNDER',   icon: '🔽', desc: 'Under 8/9 with shield digit' },
                      { type: 'EVEN',    icon: '⚖',  desc: 'Odd dominance correction' },
                      { type: 'ODD',     icon: '🎲', desc: 'Even dominance correction' },
                      { type: 'RISE',    icon: '📈', desc: 'Momentum continuation / exhaustion reversal' },
                      { type: 'FALL',    icon: '📉', desc: 'Bearish momentum / exhaustion' },
                    ].map((s) => (
                      <div key={s.type} className="flex items-center gap-3">
                        <span className="text-lg">{s.icon}</span>
                        <div>
                          <span className="text-xs font-bold" style={{ color: TYPE_COLOR[s.type] }}>{s.type}</span>
                          <p className="text-gray-600 text-[10px]">{s.desc}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                  <p className="text-gray-700 text-[10px] mt-3 pt-3 border-t" style={{ borderColor: 'rgba(255,255,255,0.05)' }}>
                    Click any market card to inspect digits & signals
                  </p>
                </div>
              )}

              <div className="rounded-xl p-4" style={{ background: '#0d1117', border: '1px solid rgba(0,200,150,0.12)' }}>
                <p className="text-gray-400 text-xs tracking-widest mb-3 font-bold">⚡ TOP 5 SIGNALS</p>
                {allSignals.length === 0 ? (
                  <p className="text-gray-600 text-xs text-center py-3">Scanner not started</p>
                ) : (
                  allSignals.slice(0, 5).map((sig, i) => {
                    const color = TYPE_COLOR[sig.type] || '#6b7280';
                    return (
                      <div key={i} className="flex items-center gap-2 mb-2">
                        <span className="text-base w-5 text-center">{TYPE_ICON[sig.type]}</span>
                        <div className="flex-1 min-w-0">
                          <span className="text-xs font-bold" style={{ color }}>
                            {sig.type}{sig.digit !== undefined ? ` ${sig.digit}` : ''}
                          </span>
                          <span className="text-gray-600 text-[10px] ml-1">{sig.short}</span>
                        </div>
                        <span className="text-xs font-black flex-shrink-0" style={{ color }}>{sig.confidence}%</span>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        )}

        <p className="text-center text-gray-800 text-xs mt-6 tracking-widest">
          Made by AHMED SYN TRADER · Trade With The Best Win Easy
        </p>
      </div>
    </div>
  );
}
