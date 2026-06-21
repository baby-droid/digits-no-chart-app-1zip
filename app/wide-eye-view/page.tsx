'use client';

import { useState, useEffect, useRef } from 'react';
import { useDerivWSContext } from '@/components/custom/deriv-ws-provider';

const SYMBOLS = [
  { value: 'R_10',    label: 'Volatility 10 Index' },
  { value: 'R_25',    label: 'Volatility 25 Index' },
  { value: 'R_50',    label: 'Volatility 50 Index' },
  { value: 'R_75',    label: 'Volatility 75 Index' },
  { value: 'R_100',   label: 'Volatility 100 Index' },
  { value: '1HZ10V',  label: 'Volatility 10 (1s) Index' },
  { value: '1HZ25V',  label: 'Volatility 25 (1s) Index' },
  { value: '1HZ50V',  label: 'Volatility 50 (1s) Index' },
  { value: '1HZ75V',  label: 'Volatility 75 (1s) Index' },
  { value: '1HZ100V', label: 'Volatility 100 (1s) Index' },
];

const TICK_WINDOWS = [100, 500, 1000, 2000];

type DigitColor = 'green' | 'blue' | 'yellow' | 'red' | 'default';

function getDigitColors(percentages: number[]): DigitColor[] {
  const uniqueSorted = [...new Set(percentages)].sort((a, b) => b - a);
  const len = uniqueSorted.length;
  return percentages.map((p) => {
    const rank = uniqueSorted.indexOf(p);
    if (len === 1) return 'green';
    if (rank === 0) return 'green';
    if (rank === len - 1) return 'red';
    if (len >= 3 && rank === 1) return 'blue';
    if (len >= 4 && rank === len - 2) return 'yellow';
    return 'default';
  });
}

const colorStyles: Record<DigitColor, { bg: string; border: string; text: string; label: string }> = {
  green:   { bg: 'rgba(0,200,150,0.15)',  border: '#00c896', text: '#00c896',  label: 'HIGHEST' },
  blue:    { bg: 'rgba(59,130,246,0.15)', border: '#3b82f6', text: '#3b82f6',  label: '2nd HIGH' },
  yellow:  { bg: 'rgba(234,179,8,0.15)',  border: '#eab308', text: '#eab308',  label: '2nd LOW' },
  red:     { bg: 'rgba(220,38,38,0.15)',  border: '#dc2626', text: '#ef4444',  label: 'LOWEST' },
  default: { bg: 'rgba(255,255,255,0.04)', border: 'rgba(255,255,255,0.1)', text: '#9ca3af', label: '' },
};

function extractLastDigit(price: number, pipSize: number): number {
  const decimals = Math.max(0, Math.round(-Math.log10(pipSize)));
  const str = price.toFixed(decimals);
  return parseInt(str.slice(-1), 10);
}

export default function WideEyeViewPage() {
  const { ws, isConnected } = useDerivWSContext();
  const [symbol, setSymbol] = useState('R_100');
  const [tickWindow, setTickWindow] = useState(500);
  const [ticks, setTicks] = useState<number[]>([]);
  const [lastDigit, setLastDigit] = useState<number | null>(null);
  const [pipSize, setPipSize] = useState(0.001);
  const unsubscribeRef = useRef<(() => void) | null>(null);
  const pipRef = useRef(0.001);

  useEffect(() => { pipRef.current = pipSize; }, [pipSize]);

  useEffect(() => {
    if (!ws || !isConnected) return;

    if (unsubscribeRef.current) {
      unsubscribeRef.current();
      unsubscribeRef.current = null;
    }
    setTicks([]);
    setLastDigit(null);

    let cancelled = false;

    ws.subscribe({ ticks: symbol }, (data) => {
      if (cancelled) return;
      const d = data as Record<string, unknown>;
      if (d.msg_type === 'tick' && d.tick) {
        const tick = d.tick as Record<string, number>;
        if (tick.symbol !== undefined && String(tick.symbol) !== symbol) return;
        const price = tick.quote as number;
        const pip = pipRef.current;
        const digit = extractLastDigit(price, pip);
        setLastDigit(digit);
        setTicks((prev) => [...prev, digit].slice(-tickWindow));
      }
    }).then(({ unsubscribe }) => {
      if (cancelled) { unsubscribe(); return; }
      unsubscribeRef.current = unsubscribe;
    }).catch(() => {});

    ws.send({ proposal: 1, amount: 1, basis: 'stake', contract_type: 'CALL', currency: 'USD', duration: 1, duration_unit: 't', symbol })
      .then((res) => {
        const r = res as Record<string, unknown>;
        if (r.proposal) {
          const p = r.proposal as Record<string, unknown>;
          const ps = p.pip_size as number | undefined;
          if (ps) { pipRef.current = ps; setPipSize(ps); }
        }
      }).catch(() => {});

    return () => {
      cancelled = true;
      if (unsubscribeRef.current) {
        unsubscribeRef.current();
        unsubscribeRef.current = null;
      }
    };
  }, [ws, isConnected, symbol]);

  const digitCounts = Array.from({ length: 10 }, (_, d) => ticks.filter((t) => t === d).length);
  const total = ticks.length || 1;
  const percentages = digitCounts.map((c) => (c / total) * 100);
  const colors = getDigitColors(percentages);

  return (
    <div className="min-h-screen p-6" style={{ background: '#030712' }}>
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center gap-3 mb-6">
          <span className="text-2xl">👁️</span>
          <div>
            <h1 className="text-white font-bold tracking-wider">WIDE EYE VIEW</h1>
            <p className="text-gray-500 text-xs tracking-widest">Live digit distribution with color coding</p>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full animate-pulse ${isConnected ? 'bg-[#00c896]' : 'bg-red-500'}`} />
            <span className="text-xs text-gray-500">{ticks.length} ticks</span>
          </div>
        </div>

        <div className="flex flex-wrap gap-3 mb-6">
          <select
            value={symbol}
            onChange={(e) => setSymbol(e.target.value)}
            className="rounded-lg px-3 py-2 text-sm text-white outline-none"
            style={{ background: '#0d1117', border: '1px solid rgba(0,200,150,0.2)' }}
          >
            {SYMBOLS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>

          <div className="flex gap-2">
            {TICK_WINDOWS.map((w) => (
              <button
                key={w}
                onClick={() => setTickWindow(w)}
                className="px-3 py-2 rounded-lg text-sm font-medium transition-all"
                style={{
                  background: tickWindow === w ? 'rgba(0,200,150,0.15)' : '#0d1117',
                  color: tickWindow === w ? '#00c896' : '#6b7280',
                  border: `1px solid ${tickWindow === w ? '#00c896' : 'rgba(255,255,255,0.06)'}`,
                }}
              >
                {w}
              </button>
            ))}
          </div>
        </div>

        {lastDigit !== null && (
          <div className="flex items-center gap-3 mb-6 rounded-xl p-4" style={{ background: 'rgba(0,200,150,0.08)', border: '1px solid rgba(0,200,150,0.2)' }}>
            <span className="text-gray-400 text-sm">Last digit:</span>
            <span className="text-4xl font-black text-[#00c896]">{lastDigit}</span>
            <div className="ml-4 h-8 border-l border-white/10" />
            <div className="flex gap-2 flex-wrap">
              {Object.entries(colorStyles).filter(([k]) => k !== 'default').map(([key, style]) => (
                <div key={key} className="flex items-center gap-1.5">
                  <div className="w-3 h-3 rounded-full" style={{ background: style.border }} />
                  <span className="text-xs text-gray-400">{style.label}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {ticks.length === 0 && (
          <div className="text-center py-16 rounded-xl" style={{ background: '#0d1117', border: '1px solid rgba(255,255,255,0.06)' }}>
            {isConnected ? (
              <>
                <div className="w-8 h-8 border-2 border-[#00c896] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
                <p className="text-gray-500 text-sm">Connecting to {SYMBOLS.find(s => s.value === symbol)?.label}…</p>
              </>
            ) : (
              <>
                <p className="text-3xl mb-3">📡</p>
                <p className="text-gray-500 text-sm">Not connected to Deriv WebSocket</p>
              </>
            )}
          </div>
        )}

        {ticks.length > 0 && (
          <div className="grid grid-cols-5 gap-3 mb-6">
            {Array.from({ length: 10 }, (_, d) => {
              const color = colors[d];
              const style = colorStyles[color];
              const pct = percentages[d];
              const isLast = lastDigit === d;
              return (
                <div
                  key={d}
                  className="rounded-xl p-4 text-center transition-all"
                  style={{
                    background: isLast ? style.bg : 'rgba(255,255,255,0.03)',
                    border: `2px solid ${isLast ? style.border : color !== 'default' ? style.border + '40' : 'rgba(255,255,255,0.06)'}`,
                    transform: isLast ? 'scale(1.05)' : 'scale(1)',
                  }}
                >
                  <div className="text-3xl font-black mb-1" style={{ color: style.text }}>{d}</div>
                  <div className="text-xs font-bold mb-1" style={{ color: style.text }}>
                    {pct.toFixed(1)}%
                  </div>
                  <div className="text-[10px] text-gray-600">{digitCounts[d]}</div>
                  {style.label && (
                    <div className="mt-1 text-[9px] font-bold tracking-wider" style={{ color: style.text }}>
                      {style.label}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {ticks.length > 0 && (
          <div className="rounded-xl p-5" style={{ background: '#0d1117', border: '1px solid rgba(255,255,255,0.06)' }}>
            <p className="text-gray-500 text-xs tracking-widest mb-4 font-semibold">TICK HISTORY (last 50)</p>
            <div className="flex flex-wrap gap-1.5">
              {ticks.slice(-50).map((t, i) => {
                const color = colors[t];
                const style = colorStyles[color];
                return (
                  <div
                    key={i}
                    className="w-7 h-7 rounded-lg flex items-center justify-center text-xs font-black"
                    style={{
                      background: color !== 'default' ? style.bg : 'rgba(255,255,255,0.04)',
                      color: style.text,
                      border: `1px solid ${color !== 'default' ? style.border + '50' : 'rgba(255,255,255,0.06)'}`,
                    }}
                  >
                    {t}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { label: 'Total Ticks', value: ticks.length },
            { label: 'Even Count', value: ticks.filter((t) => t % 2 === 0).length },
            { label: 'Odd Count', value: ticks.filter((t) => t % 2 !== 0).length },
            { label: 'Pip Size', value: pipSize },
          ].map((s) => (
            <div key={s.label} className="rounded-xl p-4" style={{ background: '#0d1117', border: '1px solid rgba(255,255,255,0.06)' }}>
              <p className="text-gray-500 text-xs mb-1 tracking-widest">{s.label}</p>
              <p className="text-white font-bold text-lg">{s.value}</p>
            </div>
          ))}
        </div>

        <p className="text-center text-gray-800 text-xs mt-8 tracking-widest">
          Made by AHMED SYN TRADER · Trade With The Best Win Easy
        </p>
      </div>
    </div>
  );
}
