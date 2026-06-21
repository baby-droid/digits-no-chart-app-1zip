'use client';

import { useState, useRef } from 'react';
import { useDerivWSContext } from '@/components/custom/deriv-ws-provider';

const SYMBOLS = [
  { value: 'R_10', label: 'Volatility 10 Index' },
  { value: 'R_25', label: 'Volatility 25 Index' },
  { value: 'R_50', label: 'Volatility 50 Index' },
  { value: 'R_75', label: 'Volatility 75 Index' },
  { value: 'R_100', label: 'Volatility 100 Index' },
  { value: '1HZ10V', label: 'Volatility 10 (1s) Index' },
  { value: '1HZ100V', label: 'Volatility 100 (1s) Index' },
];

type BotType = 'rise_fall' | 'even_odd' | 'over_under';

interface BotConfig {
  type: BotType;
  symbol: string;
  stake: number;
  duration: number;
  enabled: boolean;
  runs: number;
  wins: number;
  losses: number;
  profit: number;
  active: boolean;
}

export default function AutoTradePage() {
  const { auth } = useDerivWSContext();
  const { authState } = auth;
  const isAuthenticated = authState === 'authenticated';

  const [bots, setBots] = useState<BotConfig[]>([
    { type: 'rise_fall', symbol: 'R_100', stake: 1, duration: 5, enabled: true, runs: 0, wins: 0, losses: 0, profit: 0, active: false },
    { type: 'even_odd', symbol: 'R_50', stake: 0.5, duration: 1, enabled: false, runs: 0, wins: 0, losses: 0, profit: 0, active: false },
    { type: 'over_under', symbol: 'R_10', stake: 1, duration: 5, enabled: false, runs: 0, wins: 0, losses: 0, profit: 0, active: false },
  ]);

  const botLabels: Record<BotType, { label: string; icon: string; color: string }> = {
    rise_fall: { label: 'Rise / Fall', icon: '📈', color: '#00c896' },
    even_odd:  { label: 'Even / Odd',  icon: '⚖️',  color: '#3b82f6' },
    over_under:{ label: 'Over / Under',icon: '🎯',  color: '#f97316' },
  };

  const toggleBot = (index: number) => {
    if (!isAuthenticated) return;
    setBots((prev) =>
      prev.map((b, i) => {
        if (i !== index) return b;
        if (b.active) return { ...b, active: false };
        return { ...b, active: true };
      })
    );
  };

  const updateBot = (index: number, field: keyof BotConfig, value: unknown) => {
    setBots((prev) => prev.map((b, i) => (i === index ? { ...b, [field]: value } : b)));
  };

  const totalRuns = bots.reduce((s, b) => s + b.runs, 0);
  const totalWins = bots.reduce((s, b) => s + b.wins, 0);
  const totalProfit = bots.reduce((s, b) => s + b.profit, 0);

  return (
    <div className="min-h-screen p-6" style={{ background: '#030712' }}>
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center gap-3 mb-6">
          <span className="text-2xl">⚡</span>
          <div>
            <h1 className="text-white font-bold tracking-wider">AUTO TRADE</h1>
            <p className="text-gray-500 text-xs tracking-widest">Automated multi-bot trading system</p>
          </div>
          {!isAuthenticated && (
            <div
              className="ml-auto text-xs text-yellow-400 rounded-lg px-3 py-1.5 flex items-center gap-2"
              style={{ background: 'rgba(234,179,8,0.1)', border: '1px solid rgba(234,179,8,0.3)' }}
            >
              ⚠️ Login required to run bots
            </div>
          )}
        </div>

        <div className="grid grid-cols-3 gap-3 mb-6">
          {[
            { label: 'Total Runs', value: totalRuns, color: '#00c896' },
            { label: 'Total Wins', value: totalWins, color: '#3b82f6' },
            { label: 'Net Profit', value: `${totalProfit >= 0 ? '+' : ''}${totalProfit.toFixed(2)} USD`, color: totalProfit >= 0 ? '#00c896' : '#ef4444' },
          ].map((stat) => (
            <div key={stat.label} className="rounded-xl p-4 text-center" style={{ background: '#0d1117', border: '1px solid rgba(0,200,150,0.12)' }}>
              <p className="text-gray-500 text-xs mb-1">{stat.label}</p>
              <p className="text-xl font-bold" style={{ color: stat.color }}>{stat.value}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {bots.map((bot, i) => {
            const info = botLabels[bot.type];
            return (
              <div
                key={i}
                className="rounded-xl p-5 flex flex-col gap-4"
                style={{
                  background: '#0d1117',
                  border: `1px solid ${bot.active ? info.color + '40' : 'rgba(0,200,150,0.12)'}`,
                  boxShadow: bot.active ? `0 0 20px ${info.color}15` : 'none',
                }}
              >
                <div className="flex items-center gap-2">
                  <span className="text-xl">{info.icon}</span>
                  <span className="text-white font-bold text-sm">{info.label}</span>
                  {bot.active && (
                    <div className="ml-auto flex items-center gap-1">
                      <div className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: info.color }} />
                      <span className="text-xs font-semibold" style={{ color: info.color }}>LIVE</span>
                    </div>
                  )}
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="text-gray-500 text-xs">Symbol</label>
                    <select
                      value={bot.symbol}
                      onChange={(e) => updateBot(i, 'symbol', e.target.value)}
                      disabled={bot.active}
                      className="w-full mt-1 rounded-lg px-2 py-1.5 text-xs text-white outline-none"
                      style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }}
                    >
                      {SYMBOLS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-gray-500 text-xs">Stake (USD)</label>
                      <input
                        type="number"
                        value={bot.stake}
                        onChange={(e) => updateBot(i, 'stake', Number(e.target.value))}
                        disabled={bot.active}
                        min={0.35}
                        step={0.1}
                        className="w-full mt-1 rounded-lg px-2 py-1.5 text-xs text-white outline-none"
                        style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }}
                      />
                    </div>
                    <div>
                      <label className="text-gray-500 text-xs">Duration (ticks)</label>
                      <input
                        type="number"
                        value={bot.duration}
                        onChange={(e) => updateBot(i, 'duration', Number(e.target.value))}
                        disabled={bot.active}
                        min={1}
                        max={10}
                        className="w-full mt-1 rounded-lg px-2 py-1.5 text-xs text-white outline-none"
                        style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }}
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 text-center">
                  <div>
                    <p className="text-gray-600 text-[10px]">RUNS</p>
                    <p className="text-white font-bold text-sm">{bot.runs}</p>
                  </div>
                  <div>
                    <p className="text-gray-600 text-[10px]">WINS</p>
                    <p className="text-[#00c896] font-bold text-sm">{bot.wins}</p>
                  </div>
                  <div>
                    <p className="text-gray-600 text-[10px]">PROFIT</p>
                    <p className="font-bold text-sm" style={{ color: bot.profit >= 0 ? '#00c896' : '#ef4444' }}>
                      {bot.profit >= 0 ? '+' : ''}{bot.profit.toFixed(2)}
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => toggleBot(i)}
                  disabled={!isAuthenticated}
                  className="w-full py-2.5 rounded-xl font-bold text-sm transition-all"
                  style={{
                    background: bot.active
                      ? 'rgba(220,38,38,0.15)'
                      : isAuthenticated ? `${info.color}20` : 'rgba(255,255,255,0.05)',
                    color: bot.active ? '#ef4444' : isAuthenticated ? info.color : '#4b5563',
                    border: `1px solid ${bot.active ? '#dc2626' : isAuthenticated ? info.color : 'rgba(255,255,255,0.1)'}`,
                    cursor: isAuthenticated ? 'pointer' : 'not-allowed',
                  }}
                >
                  {bot.active ? '⏹ STOP BOT' : '▶ START BOT'}
                </button>
              </div>
            );
          })}
        </div>

        <p className="text-center text-gray-800 text-xs mt-8 tracking-widest">
          Made by AHMED SYN TRADER · Trade With The Best Win Easy
        </p>
      </div>
    </div>
  );
}
