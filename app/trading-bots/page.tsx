'use client';

import { useState } from 'react';
import Link from 'next/link';

interface Bot {
  id: string;
  name: string;
  type: string;
  symbol: string;
  status: 'idle' | 'running' | 'paused';
  runs: number;
  wins: number;
  profit: number;
  stake: number;
}

const sampleBots: Bot[] = [
  { id: '1', name: 'Digit Over Bot', type: 'DIGITOVER', symbol: 'R_100', status: 'idle', runs: 0, wins: 0, profit: 0, stake: 1 },
  { id: '2', name: 'Even/Odd Hunter', type: 'DIGITEVEN', symbol: 'R_50', status: 'idle', runs: 0, wins: 0, profit: 0, stake: 0.5 },
  { id: '3', name: 'Rise Predictor', type: 'CALL', symbol: '1HZ100V', status: 'idle', runs: 0, wins: 0, profit: 0, stake: 1 },
];

export default function TradingBotsPage() {
  const [bots, setBots] = useState<Bot[]>(sampleBots);

  const toggleBot = (id: string) => {
    setBots((prev) =>
      prev.map((b) => {
        if (b.id !== id) return b;
        return { ...b, status: b.status === 'running' ? 'paused' : 'running' };
      })
    );
  };

  const typeColors: Record<string, string> = {
    DIGITOVER: '#00c896',
    DIGITUNDER: '#3b82f6',
    DIGITEVEN: '#a855f7',
    DIGITODD: '#f97316',
    CALL: '#00c896',
    PUT: '#ef4444',
    DIGITMATCH: '#eab308',
    DIGITDIFF: '#06b6d4',
  };

  return (
    <div className="min-h-screen p-6" style={{ background: '#030712' }}>
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center gap-3 mb-6">
          <span className="text-2xl">🔄</span>
          <div>
            <h1 className="text-white font-bold tracking-wider">TRADING BOTS</h1>
            <p className="text-gray-500 text-xs tracking-widest">Manage and monitor your bots</p>
          </div>
          <Link
            href="/bot-builder"
            className="ml-auto px-4 py-2 rounded-lg text-sm font-semibold"
            style={{ background: 'rgba(0,200,150,0.1)', color: '#00c896', border: '1px solid rgba(0,200,150,0.3)' }}
          >
            + New Bot
          </Link>
        </div>

        <div className="grid grid-cols-3 gap-4 mb-6">
          {[
            { label: 'Total Bots', value: bots.length, color: '#00c896' },
            { label: 'Running', value: bots.filter((b) => b.status === 'running').length, color: '#3b82f6' },
            { label: 'Net Profit', value: `$${bots.reduce((s, b) => s + b.profit, 0).toFixed(2)}`, color: '#a855f7' },
          ].map((s) => (
            <div key={s.label} className="rounded-xl p-4 text-center" style={{ background: '#0d1117', border: '1px solid rgba(0,200,150,0.12)' }}>
              <p className="text-gray-500 text-xs mb-1">{s.label}</p>
              <p className="text-xl font-bold" style={{ color: s.color }}>{s.value}</p>
            </div>
          ))}
        </div>

        <div className="space-y-3">
          {bots.map((bot) => {
            const winRate = bot.runs > 0 ? ((bot.wins / bot.runs) * 100).toFixed(1) : '—';
            const color = typeColors[bot.type] || '#6b7280';
            return (
              <div
                key={bot.id}
                className="rounded-xl p-5"
                style={{
                  background: '#0d1117',
                  border: `1px solid ${bot.status === 'running' ? color + '40' : 'rgba(0,200,150,0.12)'}`,
                }}
              >
                <div className="flex items-center gap-4">
                  <div
                    className="w-2 h-2 rounded-full flex-shrink-0"
                    style={{
                      background: bot.status === 'running' ? color : bot.status === 'paused' ? '#eab308' : '#374151',
                      boxShadow: bot.status === 'running' ? `0 0 8px ${color}` : 'none',
                    }}
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-white font-semibold text-sm">{bot.name}</span>
                      <span
                        className="text-xs px-2 py-0.5 rounded"
                        style={{ background: `${color}20`, color }}
                      >
                        {bot.type}
                      </span>
                      <span className="text-gray-600 text-xs">{bot.symbol}</span>
                    </div>
                    <div className="flex gap-4 text-xs text-gray-500">
                      <span>Stake: <strong className="text-gray-300">${bot.stake}</strong></span>
                      <span>Runs: <strong className="text-gray-300">{bot.runs}</strong></span>
                      <span>Win Rate: <strong style={{ color: '#00c896' }}>{winRate}{bot.runs > 0 ? '%' : ''}</strong></span>
                      <span>Profit: <strong style={{ color: bot.profit >= 0 ? '#00c896' : '#ef4444' }}>${bot.profit.toFixed(2)}</strong></span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span
                      className="text-xs px-2 py-1 rounded-full font-medium"
                      style={{
                        background: bot.status === 'running' ? `${color}20` : bot.status === 'paused' ? 'rgba(234,179,8,0.1)' : 'rgba(255,255,255,0.05)',
                        color: bot.status === 'running' ? color : bot.status === 'paused' ? '#eab308' : '#6b7280',
                      }}
                    >
                      {bot.status.toUpperCase()}
                    </span>

                    <button
                      onClick={() => toggleBot(bot.id)}
                      className="w-8 h-8 rounded-lg flex items-center justify-center transition-all"
                      style={{
                        background: bot.status === 'running' ? 'rgba(220,38,38,0.15)' : `${color}20`,
                        color: bot.status === 'running' ? '#ef4444' : color,
                        border: `1px solid ${bot.status === 'running' ? '#dc2626' : color}`,
                      }}
                    >
                      {bot.status === 'running' ? '⏸' : '▶'}
                    </button>

                    <button
                      className="w-8 h-8 rounded-lg flex items-center justify-center"
                      style={{ background: 'rgba(255,255,255,0.05)', color: '#6b7280', border: '1px solid rgba(255,255,255,0.1)' }}
                    >
                      ⚙
                    </button>
                  </div>
                </div>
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
