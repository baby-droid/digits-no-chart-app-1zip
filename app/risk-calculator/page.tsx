'use client';

import { useState, useMemo } from 'react';

export default function RiskCalculatorPage() {
  const [balance, setBalance] = useState(100);
  const [riskPercent, setRiskPercent] = useState(2);
  const [stake, setStake] = useState(1);
  const [payout, setPayout] = useState(1.95);
  const [martingaleSteps, setMartingaleSteps] = useState(3);
  const [martingaleMultiplier, setMartingaleMultiplier] = useState(2);

  const riskAmount = (balance * riskPercent) / 100;
  const potentialProfit = stake * (payout - 1);
  const potentialLoss = stake;
  const rrRatio = potentialProfit / potentialLoss;

  const martingaleStakes = useMemo(() => {
    const steps = [];
    let s = stake;
    let totalRisk = 0;
    for (let i = 0; i < martingaleSteps; i++) {
      totalRisk += s;
      steps.push({ step: i + 1, stake: s, cumulative: totalRisk });
      s = +(s * martingaleMultiplier).toFixed(4);
    }
    return steps;
  }, [stake, martingaleSteps, martingaleMultiplier]);

  const maxMartingaleLoss = martingaleStakes[martingaleStakes.length - 1]?.cumulative || 0;
  const pctOfBalance = (maxMartingaleLoss / balance) * 100;

  const inputCls = "w-full rounded-lg px-3 py-2 text-sm text-white outline-none";
  const inputStyle = { background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' };

  return (
    <div className="min-h-screen p-6" style={{ background: '#030712' }}>
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center gap-3 mb-6">
          <span className="text-2xl">🧮</span>
          <div>
            <h1 className="text-white font-bold tracking-wider">RISK CALCULATOR</h1>
            <p className="text-gray-500 text-xs tracking-widest">Manage your risk before trading</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="space-y-4">
            <div className="rounded-xl p-5" style={{ background: '#0d1117', border: '1px solid rgba(0,200,150,0.15)' }}>
              <p className="text-gray-400 text-xs tracking-widest mb-4 font-semibold">BASIC PARAMETERS</p>
              <div className="space-y-4">
                {[
                  { label: 'Account Balance (USD)', value: balance, setter: setBalance, min: 1 },
                  { label: 'Risk per Trade (%)', value: riskPercent, setter: setRiskPercent, min: 0.1, max: 100, step: 0.1 },
                  { label: 'Stake (USD)', value: stake, setter: setStake, min: 0.35, step: 0.05 },
                  { label: 'Payout Multiplier', value: payout, setter: setPayout, min: 1.01, step: 0.01 },
                ].map((field) => (
                  <div key={field.label}>
                    <label className="text-gray-500 text-xs block mb-1.5">{field.label}</label>
                    <input
                      className={inputCls}
                      style={inputStyle}
                      type="number"
                      value={field.value}
                      min={field.min}
                      max={field.max}
                      step={field.step || 1}
                      onChange={(e) => field.setter(Number(e.target.value))}
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-xl p-5" style={{ background: '#0d1117', border: '1px solid rgba(0,200,150,0.15)' }}>
              <p className="text-gray-400 text-xs tracking-widest mb-4 font-semibold">MARTINGALE RISK</p>
              <div className="grid grid-cols-2 gap-3 mb-4">
                <div>
                  <label className="text-gray-500 text-xs block mb-1.5">Steps</label>
                  <input
                    className={inputCls}
                    style={inputStyle}
                    type="number"
                    value={martingaleSteps}
                    min={1}
                    max={10}
                    onChange={(e) => setMartingaleSteps(Number(e.target.value))}
                  />
                </div>
                <div>
                  <label className="text-gray-500 text-xs block mb-1.5">Multiplier</label>
                  <input
                    className={inputCls}
                    style={inputStyle}
                    type="number"
                    value={martingaleMultiplier}
                    min={1.1}
                    step={0.1}
                    onChange={(e) => setMartingaleMultiplier(Number(e.target.value))}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                {martingaleStakes.map((step) => (
                  <div key={step.step} className="flex items-center gap-3 text-xs">
                    <span className="text-gray-600 w-12">Step {step.step}</span>
                    <span className="text-white font-medium w-16">${step.stake.toFixed(2)}</span>
                    <div className="flex-1 h-1.5 rounded overflow-hidden" style={{ background: 'rgba(255,255,255,0.04)' }}>
                      <div
                        className="h-full rounded"
                        style={{
                          width: `${Math.min(100, (step.cumulative / balance) * 100)}%`,
                          background: step.cumulative / balance > 0.5 ? '#ef4444' : step.cumulative / balance > 0.2 ? '#eab308' : '#00c896',
                        }}
                      />
                    </div>
                    <span className="text-gray-500 w-16 text-right">Total: ${step.cumulative.toFixed(2)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="rounded-xl p-5" style={{ background: '#0d1117', border: '1px solid rgba(0,200,150,0.15)' }}>
              <p className="text-gray-400 text-xs tracking-widest mb-4 font-semibold">TRADE ANALYSIS</p>
              <div className="space-y-4">
                {[
                  { label: 'Max Risk Amount', value: `$${riskAmount.toFixed(2)}`, color: '#ef4444', desc: `${riskPercent}% of $${balance}` },
                  { label: 'Potential Profit', value: `$${potentialProfit.toFixed(2)}`, color: '#00c896', desc: 'per trade win' },
                  { label: 'Potential Loss', value: `$${potentialLoss.toFixed(2)}`, color: '#ef4444', desc: 'per trade loss' },
                  { label: 'Risk/Reward Ratio', value: `1 : ${rrRatio.toFixed(2)}`, color: rrRatio >= 1 ? '#00c896' : '#eab308', desc: 'reward per unit of risk' },
                ].map((row) => (
                  <div key={row.label} className="flex justify-between items-start p-3 rounded-lg" style={{ background: 'rgba(255,255,255,0.03)' }}>
                    <div>
                      <p className="text-gray-500 text-xs">{row.label}</p>
                      <p className="text-gray-600 text-[10px]">{row.desc}</p>
                    </div>
                    <p className="font-bold text-lg" style={{ color: row.color }}>{row.value}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-xl p-5" style={{ background: '#0d1117', border: '1px solid rgba(0,200,150,0.15)' }}>
              <p className="text-gray-400 text-xs tracking-widest mb-4 font-semibold">MARTINGALE SUMMARY</p>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-500 text-sm">Max Total Loss</span>
                  <span className="font-bold text-lg text-red-400">${maxMartingaleLoss.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500 text-sm">% of Balance</span>
                  <span className="font-bold text-lg" style={{ color: pctOfBalance > 50 ? '#ef4444' : pctOfBalance > 20 ? '#eab308' : '#00c896' }}>
                    {pctOfBalance.toFixed(1)}%
                  </span>
                </div>
                <div className="mt-4 p-3 rounded-lg" style={{ background: pctOfBalance > 50 ? 'rgba(220,38,38,0.1)' : pctOfBalance > 20 ? 'rgba(234,179,8,0.1)' : 'rgba(0,200,150,0.08)', border: `1px solid ${pctOfBalance > 50 ? 'rgba(220,38,38,0.3)' : pctOfBalance > 20 ? 'rgba(234,179,8,0.3)' : 'rgba(0,200,150,0.2)'}` }}>
                  <p className="text-xs" style={{ color: pctOfBalance > 50 ? '#ef4444' : pctOfBalance > 20 ? '#eab308' : '#00c896' }}>
                    {pctOfBalance > 50
                      ? '⚠️ DANGER: Maximum loss exceeds 50% of balance!'
                      : pctOfBalance > 20
                      ? '⚡ CAUTION: Maximum loss is significant (>20%).'
                      : '✅ Risk level appears manageable (<20% of balance).'}
                  </p>
                </div>
              </div>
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
