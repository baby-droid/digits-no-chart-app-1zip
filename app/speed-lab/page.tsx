'use client';

import { useState, useRef, useCallback } from 'react';
import { useDerivWSContext } from '@/components/custom/deriv-ws-provider';

const SYMBOLS = [
  { value: 'R_100', label: 'Volatility 100 (1s) Index' },
  { value: '1HZ100V', label: 'Volatility 100 Index' },
  { value: 'R_10', label: 'Volatility 10 Index' },
];

interface TradeResult {
  time: number;
  status: 'success' | 'error';
  ms: number;
}

export default function SpeedLabPage() {
  const { ws, auth } = useDerivWSContext();
  const { authState, activeAccount } = auth;
  const isAuthenticated = authState === 'authenticated';

  const [symbol, setSymbol] = useState('R_100');
  const [stake, setStake] = useState(0.35);
  const [running, setRunning] = useState(false);
  const [results, setResults] = useState<TradeResult[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const runningRef = useRef(false);

  const avgMs = results.length > 0 ? results.reduce((s, r) => s + r.ms, 0) / results.length : 0;
  const fastestMs = results.length > 0 ? Math.min(...results.map((r) => r.ms)) : 0;
  const slowestMs = results.length > 0 ? Math.max(...results.map((r) => r.ms)) : 0;

  const runOneTrade = useCallback((): Promise<number> => {
    return new Promise((resolve, reject) => {
      if (!ws) return reject(new Error('No WS'));

      const start = performance.now();
      const reqId = Date.now();

      const proposalReq = {
        proposal: 1,
        amount: stake,
        basis: 'stake',
        contract_type: 'DIGITOVER',
        currency: 'USD',
        duration: 5,
        duration_unit: 't',
        symbol,
        barrier: '4',
        req_id: reqId,
      };

      let proposalId: string | null = null;

      const onMsg = (event: MessageEvent) => {
        try {
          const data = JSON.parse(event.data);
          if (data.msg_type === 'proposal' && data.req_id === reqId) {
            proposalId = data.proposal?.id;
            if (proposalId) {
              ws.send(JSON.stringify({ buy: proposalId, price: stake, req_id: reqId + 1 }));
            }
          }
          if (data.msg_type === 'buy' && data.req_id === reqId + 1) {
            const elapsed = performance.now() - start;
            ws.removeEventListener('message', onMsg);
            resolve(Math.round(elapsed));
          }
          if (data.error && (data.req_id === reqId || data.req_id === reqId + 1)) {
            ws.removeEventListener('message', onMsg);
            reject(new Error(data.error.message));
          }
        } catch {}
      };

      ws.addEventListener('message', onMsg);
      ws.send(JSON.stringify(proposalReq));

      setTimeout(() => {
        ws.removeEventListener('message', onMsg);
        reject(new Error('Timeout'));
      }, 5000);
    });
  }, [ws, stake, symbol]);

  const startRun = useCallback(async () => {
    if (!isAuthenticated || !ws || running) return;
    setRunning(true);
    runningRef.current = true;
    setResults([]);
    setTotalCount(0);

    for (let i = 0; i < 10 && runningRef.current; i++) {
      try {
        const ms = await runOneTrade();
        if (!runningRef.current) break;
        setResults((prev) => [...prev, { time: Date.now(), status: 'success', ms }]);
        setTotalCount((c) => c + 1);
        await new Promise((r) => setTimeout(r, 300));
      } catch {
        if (!runningRef.current) break;
        setResults((prev) => [...prev, { time: Date.now(), status: 'error', ms: 0 }]);
        setTotalCount((c) => c + 1);
        await new Promise((r) => setTimeout(r, 500));
      }
    }

    runningRef.current = false;
    setRunning(false);
  }, [isAuthenticated, ws, running, runOneTrade]);

  const stopRun = () => {
    runningRef.current = false;
    setRunning(false);
  };

  return (
    <div className="min-h-screen p-6" style={{ background: '#030712' }}>
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center gap-3 mb-6">
          <span className="text-2xl">🚀</span>
          <div>
            <h1 className="text-white font-bold tracking-wider">SPEED LAB</h1>
            <p className="text-gray-500 text-xs tracking-widest">Ultra-fast trade execution timing</p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4 mb-6">
          {[
            { label: 'Avg Execution', value: results.length ? `${avgMs.toFixed(0)} ms` : '—', sub: 'milliseconds', color: '#00c896' },
            { label: 'Fastest Trade', value: results.length ? `${fastestMs} ms` : '—', sub: 'best time', color: '#3b82f6' },
            { label: 'Total Trades', value: totalCount, sub: 'executed', color: '#a855f7' },
          ].map((stat) => (
            <div key={stat.label} className="rounded-xl p-5 text-center" style={{ background: '#0d1117', border: '1px solid rgba(0,200,150,0.12)' }}>
              <p className="text-gray-500 text-xs mb-1">{stat.label}</p>
              <p className="text-2xl font-black mb-0.5" style={{ color: stat.color }}>{stat.value}</p>
              <p className="text-gray-600 text-xs">{stat.sub}</p>
            </div>
          ))}
        </div>

        <div className="rounded-xl p-6 mb-6" style={{ background: '#0d1117', border: '1px solid rgba(0,200,150,0.15)' }}>
          <div className="grid grid-cols-3 gap-4 mb-6">
            <div>
              <label className="text-gray-500 text-xs block mb-2">SYMBOL</label>
              <select
                value={symbol}
                onChange={(e) => setSymbol(e.target.value)}
                disabled={running}
                className="w-full rounded-lg px-3 py-2 text-sm text-white outline-none"
                style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }}
              >
                {SYMBOLS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
              </select>
            </div>
            <div>
              <label className="text-gray-500 text-xs block mb-2">STAKE (USD)</label>
              <input
                type="number"
                value={stake}
                onChange={(e) => setStake(Number(e.target.value))}
                disabled={running}
                min={0.35}
                step={0.05}
                className="w-full rounded-lg px-3 py-2 text-sm text-white outline-none"
                style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }}
              />
            </div>
            <div className="flex items-end">
              <button
                onClick={running ? stopRun : startRun}
                disabled={!isAuthenticated}
                className="w-full py-2.5 rounded-xl font-bold text-sm transition-all"
                style={{
                  background: !isAuthenticated
                    ? 'rgba(255,255,255,0.05)'
                    : running
                    ? 'rgba(220,38,38,0.15)'
                    : 'linear-gradient(135deg, #00c896, #00a87e)',
                  color: !isAuthenticated ? '#4b5563' : running ? '#ef4444' : '#000',
                  border: `1px solid ${!isAuthenticated ? 'rgba(255,255,255,0.1)' : running ? '#dc2626' : '#00c896'}`,
                  cursor: isAuthenticated ? 'pointer' : 'not-allowed',
                  boxShadow: (!running && isAuthenticated) ? '0 0 20px rgba(0,200,150,0.3)' : 'none',
                }}
              >
                {!isAuthenticated ? '🔒 LOGIN REQUIRED' : running ? '⏹ STOP' : '🚀 LAUNCH 10 TRADES'}
              </button>
            </div>
          </div>

          {running && (
            <div className="flex items-center gap-3 p-3 rounded-lg mb-4" style={{ background: 'rgba(0,200,150,0.08)', border: '1px solid rgba(0,200,150,0.2)' }}>
              <div className="w-3 h-3 rounded-full animate-ping bg-[#00c896]" />
              <span className="text-[#00c896] text-sm font-semibold">EXECUTING TRADES… {results.length}/10 completed</span>
            </div>
          )}

          {results.length > 0 && (
            <div>
              <p className="text-gray-500 text-xs tracking-widest mb-3">EXECUTION HISTORY</p>
              <div className="space-y-2">
                {results.map((r, i) => (
                  <div key={i} className="flex items-center gap-3 rounded-lg px-4 py-2.5" style={{ background: 'rgba(255,255,255,0.03)' }}>
                    <span className="text-gray-600 text-xs w-6">#{i + 1}</span>
                    <div
                      className="w-2 h-2 rounded-full flex-shrink-0"
                      style={{ background: r.status === 'success' ? '#00c896' : '#ef4444' }}
                    />
                    <span className="text-xs text-gray-400 flex-1">
                      {r.status === 'success' ? 'Trade Executed' : 'Error'}
                    </span>
                    <span className="font-bold text-sm" style={{ color: r.ms < 200 ? '#00c896' : r.ms < 500 ? '#eab308' : '#ef4444' }}>
                      {r.status === 'success' ? `${r.ms} ms` : 'FAIL'}
                    </span>
                    <div className="w-24 h-1.5 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.05)' }}>
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${Math.min(100, (r.ms / 1000) * 100)}%`,
                          background: r.ms < 200 ? '#00c896' : r.ms < 500 ? '#eab308' : '#ef4444',
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              {results.length === 10 && !running && (
                <div className="mt-4 p-4 rounded-xl text-center" style={{ background: 'rgba(0,200,150,0.08)', border: '1px solid rgba(0,200,150,0.2)' }}>
                  <p className="text-[#00c896] font-bold">
                    ✅ Complete! Avg: {avgMs.toFixed(0)}ms · Fastest: {fastestMs}ms · Slowest: {slowestMs}ms
                  </p>
                </div>
              )}
            </div>
          )}
        </div>

        <p className="text-center text-gray-800 text-xs mt-4 tracking-widest">
          Made by AHMED SYN TRADER · Trade With The Best Win Easy
        </p>
      </div>
    </div>
  );
}
