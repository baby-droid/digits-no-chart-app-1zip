'use client';

import { useState } from 'react';
import { generateBotXml, downloadBotXml } from '@/lib/deriv-bot-xml';
import type { BotConfig } from '@/lib/deriv-bot-xml';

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
  { value: 'STPRNG',  label: 'Step Index' },
];

const TRADE_TYPES = [
  { value: 'DIGITOVER',  label: 'Over',    pair: 'DIGITUNDER', pairLabel: 'Under', hasBarrier: true,  hasPred: false },
  { value: 'DIGITUNDER', label: 'Under',   pair: 'DIGITOVER',  pairLabel: 'Over',  hasBarrier: true,  hasPred: false },
  { value: 'DIGITMATCH', label: 'Matches', pair: 'DIGITDIFF',  pairLabel: 'Differs', hasBarrier: false, hasPred: true  },
  { value: 'DIGITDIFF',  label: 'Differs', pair: 'DIGITMATCH', pairLabel: 'Matches', hasBarrier: false, hasPred: true  },
  { value: 'DIGITEVEN',  label: 'Even',    pair: 'DIGITODD',   pairLabel: 'Odd',     hasBarrier: false, hasPred: false },
  { value: 'DIGITODD',   label: 'Odd',     pair: 'DIGITEVEN',  pairLabel: 'Even',    hasBarrier: false, hasPred: false },
  { value: 'CALL',       label: 'Rise',    pair: 'PUT',        pairLabel: 'Fall',    hasBarrier: false, hasPred: false },
  { value: 'PUT',        label: 'Fall',    pair: 'CALL',       pairLabel: 'Rise',    hasBarrier: false, hasPred: false },
];

const TEMPLATES = [
  {
    label: 'Digit Starvation — Matches',
    desc: 'Enters MATCHES when a digit is absent 15–25 ticks',
    config: { tradeType: 'DIGITMATCH', symbol: 'R_25', barrier: '7', duration: 1, durationUnit: 't', stake: 0.5, martingale: false },
  },
  {
    label: 'Over 4 — Classic',
    desc: 'Trades OVER 4 on Volatility 100 using digit statistics',
    config: { tradeType: 'DIGITOVER', symbol: 'R_100', barrier: '4', duration: 1, durationUnit: 't', stake: 1, martingale: false },
  },
  {
    label: 'Even/Odd Martingale',
    desc: 'Alternates Even/Odd with 2× recovery on loss',
    config: { tradeType: 'DIGITEVEN', symbol: '1HZ100V', barrier: '5', duration: 1, durationUnit: 't', stake: 0.5, martingale: true },
  },
  {
    label: 'Rise/Fall — Momentum',
    desc: 'Trades RISE on 1s market momentum continuation',
    config: { tradeType: 'CALL', symbol: '1HZ25V', barrier: '0', duration: 5, durationUnit: 't', stake: 1, martingale: false },
  },
  {
    label: 'Under 9 — Digit Shield',
    desc: 'Under 9 when digit 9 below 10% — shield strategy',
    config: { tradeType: 'DIGITUNDER', symbol: 'R_25', barrier: '9', duration: 2, durationUnit: 't', stake: 0.5, martingale: false },
  },
];

const inp = {
  background: 'rgba(255,255,255,0.05)',
  border: '1px solid rgba(255,255,255,0.1)',
  borderRadius: '8px',
  color: 'white',
  padding: '8px 12px',
  width: '100%',
  fontSize: '13px',
  outline: 'none',
};

export default function BotBuilderPage() {
  const [name, setName] = useState('Ahmed Syn Bot');
  const [symbol, setSymbol] = useState('R_100');
  const [tradeType, setTradeType] = useState('DIGITOVER');
  const [barrier, setBarrier] = useState('4');
  const [duration, setDuration] = useState(1);
  const [durationUnit, setDurationUnit] = useState('t');
  const [stake, setStake] = useState(1);
  const [stakeType, setStakeType] = useState('stake');
  const [martingale, setMartingale] = useState(false);
  const [martingaleMultiplier, setMartingaleMultiplier] = useState(2);
  const [stopLoss, setStopLoss] = useState(10);
  const [takeProfit, setTakeProfit] = useState(10);
  const [maxRuns, setMaxRuns] = useState(100);
  const [bothContracts, setBothContracts] = useState(false);
  const [showXml, setShowXml] = useState(false);
  const [saved, setSaved] = useState(false);

  const ttInfo = TRADE_TYPES.find((t) => t.value === tradeType);
  const contractTypes = bothContracts && ttInfo
    ? [tradeType, ttInfo.pair]
    : [tradeType];

  const config: BotConfig = {
    name, symbol, tradeType, barrier, duration, durationUnit,
    stake, stakeType, martingale, martingaleMultiplier,
    stopLoss, takeProfit, maxRuns, contractTypes,
  };

  const xmlOutput = generateBotXml(config);

  const applyTemplate = (tmpl: typeof TEMPLATES[number]) => {
    setTradeType(tmpl.config.tradeType);
    setSymbol(tmpl.config.symbol);
    setBarrier(tmpl.config.barrier);
    setDuration(tmpl.config.duration);
    setDurationUnit(tmpl.config.durationUnit);
    setStake(tmpl.config.stake);
    setMartingale(tmpl.config.martingale);
    setName(tmpl.label);
  };

  const handleDownload = () => {
    downloadBotXml(config);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const block = (color: string, title: string, children: React.ReactNode) => (
    <div className="rounded-xl p-5" style={{ background: '#0d1117', border: `1px solid ${color}25` }}>
      <div className="flex items-center gap-2 mb-4">
        <div className="w-3 h-3 rounded" style={{ background: color }} />
        <span className="text-white font-semibold text-xs tracking-widest">{title}</span>
      </div>
      {children}
    </div>
  );

  return (
    <div className="min-h-screen p-6" style={{ background: '#030712' }}>
      <div className="max-w-6xl mx-auto">

        <div className="flex items-center gap-3 mb-6">
          <span className="text-2xl">🤖</span>
          <div>
            <h1 className="text-white font-bold tracking-wider">BOT BUILDER</h1>
            <p className="text-gray-500 text-xs tracking-widest">Generate Deriv DBot compatible XML files</p>
          </div>
          <div className="ml-auto flex gap-2">
            <button
              onClick={() => setShowXml((v) => !v)}
              className="px-3 py-2 rounded-lg text-xs font-semibold"
              style={{ background: showXml ? 'rgba(59,130,246,0.2)' : 'rgba(255,255,255,0.05)', color: showXml ? '#3b82f6' : '#9ca3af', border: `1px solid ${showXml ? '#3b82f6' : 'rgba(255,255,255,0.1)'}` }}
            >
              {showXml ? '📋 Hide XML' : '📋 Preview XML'}
            </button>
            <button
              onClick={handleDownload}
              className="px-4 py-2 rounded-lg text-xs font-bold"
              style={{ background: saved ? 'rgba(0,200,150,0.2)' : 'rgba(0,200,150,0.1)', color: '#00c896', border: '1px solid rgba(0,200,150,0.3)' }}
            >
              {saved ? '✅ Downloaded!' : '⬇ Download XML'}
            </button>
          </div>
        </div>

        <div className="mb-5">
          <p className="text-gray-500 text-xs tracking-widest mb-3 font-semibold">QUICK TEMPLATES</p>
          <div className="flex flex-wrap gap-2">
            {TEMPLATES.map((t) => (
              <button
                key={t.label}
                onClick={() => applyTemplate(t)}
                className="px-3 py-1.5 rounded-lg text-xs font-medium transition-all"
                style={{ background: 'rgba(0,200,150,0.06)', color: '#6b7280', border: '1px solid rgba(0,200,150,0.15)' }}
                onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.color = '#00c896'; (e.currentTarget as HTMLElement).style.borderColor = 'rgba(0,200,150,0.4)'; }}
                onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.color = '#6b7280'; (e.currentTarget as HTMLElement).style.borderColor = 'rgba(0,200,150,0.15)'; }}
                title={t.desc}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="lg:col-span-2 space-y-4">
            {block('#00c896', 'TRADE PARAMETERS', (
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="text-gray-500 text-xs block mb-1.5 tracking-widest">BOT NAME</label>
                  <input style={inp} value={name} onChange={(e) => setName(e.target.value)} placeholder="My Trading Bot" />
                </div>
                <div>
                  <label className="text-gray-500 text-xs block mb-1.5 tracking-widest">MARKET (SYMBOL)</label>
                  <select style={inp} value={symbol} onChange={(e) => setSymbol(e.target.value)}>
                    {SYMBOLS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-gray-500 text-xs block mb-1.5 tracking-widest">TRADE TYPE</label>
                  <select style={inp} value={tradeType} onChange={(e) => setTradeType(e.target.value)}>
                    {TRADE_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
                  </select>
                </div>

                {(ttInfo?.hasBarrier || ttInfo?.hasPred) && (
                  <div>
                    <label className="text-gray-500 text-xs block mb-1.5 tracking-widest">
                      {ttInfo.hasBarrier ? 'BARRIER (DIGIT 0–9)' : 'PREDICTION DIGIT'}
                    </label>
                    <select style={inp} value={barrier} onChange={(e) => setBarrier(e.target.value)}>
                      {Array.from({ length: 10 }, (_, i) => (
                        <option key={i} value={String(i)}>Digit {i}</option>
                      ))}
                    </select>
                  </div>
                )}

                {ttInfo && (
                  <div className="flex items-center gap-3 pt-4">
                    <button
                      onClick={() => setBothContracts((v) => !v)}
                      className="flex items-center gap-2 text-xs font-medium"
                      style={{ color: bothContracts ? '#00c896' : '#6b7280' }}
                    >
                      <div className="w-9 h-5 rounded-full relative" style={{ background: bothContracts ? '#00c896' : 'rgba(255,255,255,0.1)' }}>
                        <div className="absolute top-0.5 w-4 h-4 rounded-full bg-white transition-all" style={{ left: bothContracts ? '18px' : '2px' }} />
                      </div>
                      Also trade {ttInfo.pairLabel}
                    </button>
                  </div>
                )}

                <div>
                  <label className="text-gray-500 text-xs block mb-1.5 tracking-widest">DURATION</label>
                  <div className="flex gap-2">
                    <input type="number" style={{ ...inp, width: '60px' }} value={duration} min={1} max={365} onChange={(e) => setDuration(Number(e.target.value))} />
                    <select style={{ ...inp, width: 'calc(100% - 68px)' }} value={durationUnit} onChange={(e) => setDurationUnit(e.target.value)}>
                      <option value="t">Ticks</option>
                      <option value="s">Seconds</option>
                      <option value="m">Minutes</option>
                      <option value="h">Hours</option>
                      <option value="d">Days</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-gray-500 text-xs block mb-1.5 tracking-widest">STAKE TYPE</label>
                  <select style={inp} value={stakeType} onChange={(e) => setStakeType(e.target.value)}>
                    <option value="stake">Stake</option>
                    <option value="payout">Payout</option>
                  </select>
                </div>

                <div>
                  <label className="text-gray-500 text-xs block mb-1.5 tracking-widest">STAKE AMOUNT (USD)</label>
                  <input type="number" style={inp} value={stake} min={0.35} step={0.05} onChange={(e) => setStake(Number(e.target.value))} />
                </div>
              </div>
            ))}

            {block('#3b82f6', 'MARTINGALE RECOVERY', (
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2 flex items-center gap-3">
                  <button
                    onClick={() => setMartingale((v) => !v)}
                    className="flex items-center gap-2 text-sm font-medium"
                    style={{ color: martingale ? '#00c896' : '#6b7280' }}
                  >
                    <div className="w-10 h-5 rounded-full relative" style={{ background: martingale ? '#00c896' : 'rgba(255,255,255,0.1)' }}>
                      <div className="absolute top-0.5 w-4 h-4 rounded-full bg-white transition-all" style={{ left: martingale ? '22px' : '2px' }} />
                    </div>
                    Enable Martingale
                  </button>
                  {martingale && <span className="text-xs text-gray-500">Multiplies stake on each loss</span>}
                </div>
                {martingale && (
                  <div>
                    <label className="text-gray-500 text-xs block mb-1.5 tracking-widest">LOSS MULTIPLIER</label>
                    <input type="number" style={inp} value={martingaleMultiplier} min={1.1} step={0.1} onChange={(e) => setMartingaleMultiplier(Number(e.target.value))} />
                  </div>
                )}
              </div>
            ))}

            {block('#f97316', 'STOP CONDITIONS', (
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="text-gray-500 text-xs block mb-1.5 tracking-widest">STOP LOSS (USD)</label>
                  <input type="number" style={inp} value={stopLoss} min={0} step={1} onChange={(e) => setStopLoss(Number(e.target.value))} />
                </div>
                <div>
                  <label className="text-gray-500 text-xs block mb-1.5 tracking-widest">TAKE PROFIT (USD)</label>
                  <input type="number" style={inp} value={takeProfit} min={0} step={1} onChange={(e) => setTakeProfit(Number(e.target.value))} />
                </div>
                <div>
                  <label className="text-gray-500 text-xs block mb-1.5 tracking-widest">MAX RUNS</label>
                  <input type="number" style={inp} value={maxRuns} min={1} step={1} onChange={(e) => setMaxRuns(Number(e.target.value))} />
                </div>
              </div>
            ))}

            {showXml && (
              <div className="rounded-xl p-5" style={{ background: '#0d1117', border: '1px solid rgba(59,130,246,0.25)' }}>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded" style={{ background: '#3b82f6' }} />
                    <span className="text-white font-semibold text-xs tracking-widest">GENERATED XML (Deriv DBot)</span>
                  </div>
                  <button
                    onClick={() => navigator.clipboard.writeText(xmlOutput)}
                    className="text-xs text-gray-500 hover:text-[#3b82f6]"
                  >
                    📋 Copy
                  </button>
                </div>
                <pre className="text-[10px] text-green-400 overflow-x-auto max-h-60 rounded p-3" style={{ background: 'rgba(0,0,0,0.4)', fontFamily: 'monospace' }}>
                  {xmlOutput}
                </pre>
                <p className="text-gray-600 text-xs mt-3">
                  Import this XML into Deriv DBot at <span className="text-[#3b82f6]">app.deriv.com/bot</span>
                </p>
              </div>
            )}
          </div>

          <div className="space-y-4">
            {block('#a855f7', 'BOT SUMMARY', (
              <div className="space-y-2.5">
                {[
                  { label: 'Bot Name', value: name || '—' },
                  { label: 'Symbol', value: SYMBOLS.find((s) => s.value === symbol)?.label.split(' ').slice(0, 3).join(' ') || symbol },
                  { label: 'Trade Type', value: TRADE_TYPES.find((t) => t.value === tradeType)?.label || tradeType },
                  ...(ttInfo?.hasBarrier || ttInfo?.hasPred ? [{ label: ttInfo?.hasBarrier ? 'Barrier' : 'Prediction', value: `Digit ${barrier}` }] : []),
                  { label: 'Contract(s)', value: contractTypes.map((c) => TRADE_TYPES.find((t) => t.value === c)?.label || c).join(' + ') },
                  { label: 'Duration', value: `${duration} ${durationUnit === 't' ? 'tick(s)' : durationUnit === 's' ? 'sec' : durationUnit === 'm' ? 'min' : durationUnit}` },
                  { label: 'Stake', value: `$${stake} (${stakeType})` },
                  { label: 'Martingale', value: martingale ? `${martingaleMultiplier}× on loss` : 'Off' },
                  { label: 'Stop Loss', value: `$${stopLoss}` },
                  { label: 'Take Profit', value: `$${takeProfit}` },
                  { label: 'Max Runs', value: String(maxRuns) },
                ].map((row) => (
                  <div key={row.label} className="flex justify-between items-center py-1.5 border-b" style={{ borderColor: 'rgba(255,255,255,0.05)' }}>
                    <span className="text-gray-500 text-xs">{row.label}</span>
                    <span className="text-white text-xs font-semibold">{row.value}</span>
                  </div>
                ))}

                <button
                  onClick={handleDownload}
                  className="w-full mt-4 py-3 rounded-xl font-bold text-sm"
                  style={{ background: 'linear-gradient(135deg, #00c896, #00a87e)', color: '#000', boxShadow: '0 0 20px rgba(0,200,150,0.3)' }}
                >
                  ⬇ Download XML Bot
                </button>

                <p className="text-center text-gray-600 text-xs mt-2">
                  Import into Deriv DBot → app.deriv.com/bot
                </p>
              </div>
            ))}

            <div className="rounded-xl p-4" style={{ background: '#0d1117', border: '1px solid rgba(0,200,150,0.12)' }}>
              <p className="text-gray-500 text-xs tracking-widest mb-3 font-semibold">HOW TO IMPORT</p>
              <ol className="text-xs text-gray-400 space-y-2 list-decimal list-inside">
                <li>Download the XML file above</li>
                <li>Go to <span className="text-[#00c896]">app.deriv.com/bot</span></li>
                <li>Click <strong className="text-white">Import</strong> in DBot</li>
                <li>Select the downloaded XML file</li>
                <li>Click <strong className="text-white">Run Bot</strong></li>
              </ol>
            </div>
          </div>
        </div>

        <p className="text-center text-gray-800 text-xs mt-8 tracking-widest">
          Made by AHMED SYN TRADER · Trade With The Best Win Easy
        </p>
      </div>
    </div>
  );
}
