'use client';

export default function CopyTradingPage() {
  const traders = [
    { name: 'AlphaTrader99', winRate: 78.5, profit: 1250, followers: 234, risk: 'Low' },
    { name: 'DigitMaster', winRate: 71.2, profit: 890, followers: 156, risk: 'Medium' },
    { name: 'SpeedKing', winRate: 65.8, profit: 2100, followers: 89, risk: 'High' },
  ];

  return (
    <div className="min-h-screen p-6" style={{ background: '#030712' }}>
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center gap-3 mb-6">
          <span className="text-2xl">📋</span>
          <div>
            <h1 className="text-white font-bold tracking-wider">COPY TRADING</h1>
            <p className="text-gray-500 text-xs tracking-widest">Follow top-performing traders</p>
          </div>
        </div>

        <div
          className="rounded-xl p-5 mb-6"
          style={{ background: 'rgba(0,200,150,0.05)', border: '1px solid rgba(0,200,150,0.2)' }}
        >
          <p className="text-[#00c896] text-sm font-semibold mb-1">🚧 Coming Soon</p>
          <p className="text-gray-400 text-xs">
            Copy trading feature is under development. You will be able to automatically copy trades from top-performing traders.
          </p>
        </div>

        <div className="space-y-3">
          {traders.map((t) => (
            <div
              key={t.name}
              className="rounded-xl p-5"
              style={{ background: '#0d1117', border: '1px solid rgba(0,200,150,0.12)' }}
            >
              <div className="flex items-center gap-4">
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center font-black text-base"
                  style={{ background: 'rgba(0,200,150,0.15)', color: '#00c896' }}
                >
                  {t.name.charAt(0)}
                </div>
                <div className="flex-1">
                  <p className="text-white font-semibold text-sm">{t.name}</p>
                  <div className="flex gap-4 text-xs text-gray-500 mt-0.5">
                    <span>Win Rate: <strong className="text-[#00c896]">{t.winRate}%</strong></span>
                    <span>Profit: <strong className="text-[#00c896]">+${t.profit}</strong></span>
                    <span>Followers: <strong className="text-gray-300">{t.followers}</strong></span>
                    <span className={`font-medium ${t.risk === 'Low' ? 'text-[#00c896]' : t.risk === 'Medium' ? 'text-yellow-400' : 'text-red-400'}`}>
                      {t.risk} Risk
                    </span>
                  </div>
                </div>
                <button
                  className="px-4 py-1.5 rounded-lg text-xs font-semibold opacity-50 cursor-not-allowed"
                  style={{ background: 'rgba(0,200,150,0.1)', color: '#00c896', border: '1px solid rgba(0,200,150,0.2)' }}
                  disabled
                >
                  Follow
                </button>
              </div>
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
