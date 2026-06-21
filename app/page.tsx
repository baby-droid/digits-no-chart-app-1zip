'use client';

import Link from 'next/link';
import { useDerivWSContext } from '@/components/custom/deriv-ws-provider';

const pages = [
  { label: 'DTrader', href: '/dtrader', icon: '📈', desc: 'Trade digits with full controls' },
  { label: 'Wide Eye View', href: '/wide-eye-view', icon: '👁️', desc: 'Colored digit statistics circles' },
  { label: 'Analysis Tool', href: '/analysis', icon: '🔬', desc: 'Deep market digit analysis' },
  { label: 'Auto Trade', href: '/auto-trade', icon: '⚡', desc: 'Automated trading conditions' },
  { label: 'Bot Builder', href: '/bot-builder', icon: '🤖', desc: 'Configure and run trading bots' },
  { label: 'Trading Bots', href: '/trading-bots', icon: '🔄', desc: 'Manage active bots' },
  { label: 'Speed Lab', href: '/speed-lab', icon: '🚀', desc: 'Ultra-fast trade execution' },
  { label: 'Copy Trading', href: '/copy-trading', icon: '📋', desc: 'Follow top traders' },
  { label: 'Risk Calculator', href: '/risk-calculator', icon: '🧮', desc: 'Manage your risk' },
  { label: 'Reports', href: '/reports', icon: '📑', desc: 'Trade history & P&L' },
];

export default function DashboardPage() {
  const { isConnected, auth } = useDerivWSContext();
  const { authState, accounts, activeAccount, login, signUp } = auth;
  const isAuthenticated = authState === 'authenticated';

  return (
    <div className="min-h-screen p-6" style={{ background: '#030712' }}>
      <div className="max-w-5xl mx-auto">
        <div className="mb-8">
          <div className="flex items-center gap-4 mb-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo.png" alt="logo" className="w-10 h-10 object-contain" onError={(e)=>{(e.target as HTMLImageElement).style.display='none'}} />
            <div>
              <h1 className="text-2xl font-black text-white tracking-wider">
                AHMED SYN TRADER
              </h1>
              <p className="text-[#00c896] text-xs tracking-widest">DIGIT KILLER · AI TRADING SYSTEM</p>
            </div>
            <div className="ml-auto flex items-center gap-3">
              <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-[#00c896]' : 'bg-red-500'} animate-pulse`} />
              <span className="text-xs text-gray-500">{isConnected ? 'Connected' : 'Disconnected'}</span>
            </div>
          </div>
        </div>

        {!isAuthenticated && (
          <div
            className="rounded-xl border p-6 mb-8 flex flex-col sm:flex-row items-center gap-4"
            style={{ background: 'rgba(0,200,150,0.05)', borderColor: 'rgba(0,200,150,0.2)' }}
          >
            <div>
              <p className="text-white font-semibold mb-1">Connect your Deriv account</p>
              <p className="text-gray-400 text-sm">Login or sign up to start trading with full access</p>
            </div>
            <div className="flex gap-3 ml-auto">
              <button
                onClick={login}
                className="px-5 py-2 rounded-lg font-semibold text-sm text-black"
                style={{ background: '#00c896' }}
              >
                Log In
              </button>
              <button
                onClick={signUp}
                className="px-5 py-2 rounded-lg font-semibold text-sm text-[#00c896] border"
                style={{ borderColor: 'rgba(0,200,150,0.4)' }}
              >
                Sign Up
              </button>
            </div>
          </div>
        )}

        {isAuthenticated && activeAccount && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
            {[
              { label: 'Account', value: activeAccount.account_id },
              { label: 'Balance', value: `${Number(activeAccount.balance).toFixed(2)} ${activeAccount.currency}` },
              { label: 'Type', value: activeAccount.account_type === 'demo' ? 'Demo' : 'Real', color: activeAccount.account_type === 'demo' ? '#f97316' : '#00c896' },
              { label: 'Accounts', value: accounts.length },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-xl border p-4"
                style={{ background: '#0d1117', borderColor: 'rgba(0,200,150,0.15)' }}
              >
                <p className="text-gray-500 text-xs mb-1">{stat.label}</p>
                <p
                  className="text-white font-bold text-lg"
                  style={{ color: stat.color }}
                >
                  {stat.value}
                </p>
              </div>
            ))}
          </div>
        )}

        <h2 className="text-gray-400 text-xs tracking-widest mb-4 font-semibold">TRADING MODULES</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {pages.map((page) => (
            <Link
              key={page.href}
              href={page.href}
              className="group rounded-xl border p-5 transition-all duration-200 hover:scale-[1.02]"
              style={{
                background: '#0d1117',
                borderColor: 'rgba(0,200,150,0.12)',
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLElement).style.borderColor = 'rgba(0,200,150,0.4)';
                (e.currentTarget as HTMLElement).style.background = 'rgba(0,200,150,0.06)';
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLElement).style.borderColor = 'rgba(0,200,150,0.12)';
                (e.currentTarget as HTMLElement).style.background = '#0d1117';
              }}
            >
              <div className="flex items-start gap-3">
                <span className="text-2xl">{page.icon}</span>
                <div>
                  <p className="text-white font-semibold text-sm mb-1 group-hover:text-[#00c896] transition-colors">
                    {page.label}
                  </p>
                  <p className="text-gray-500 text-xs">{page.desc}</p>
                </div>
                <svg className="w-4 h-4 text-gray-600 ml-auto mt-0.5 group-hover:text-[#00c896] transition-colors flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </Link>
          ))}
        </div>

        <div className="mt-12 text-center">
          <p className="text-gray-700 text-xs tracking-widest">Made by AHMED SYN TRADER · Trade With The Best Win Easy</p>
          <p className="text-gray-800 text-xs mt-1">Powered by Deriv · v2.1</p>
        </div>
      </div>
    </div>
  );
}
