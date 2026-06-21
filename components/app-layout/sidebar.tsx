'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { cn } from '@/lib/utils';

const navItems = [
  { label: 'Dashboard', href: '/', icon: '📊' },
  { label: 'DTrader', href: '/dtrader', icon: '📈' },
  { label: 'Wide Eye View', href: '/wide-eye-view', icon: '👁️' },
  { label: 'Analysis Tool', href: '/analysis', icon: '🔬' },
  { label: 'Auto Trade', href: '/auto-trade', icon: '⚡' },
  { label: 'Bot Builder', href: '/bot-builder', icon: '🤖' },
  { label: 'Trading Bots', href: '/trading-bots', icon: '🔄' },
  { label: 'Speed Lab', href: '/speed-lab', icon: '🚀' },
  { label: 'Copy Trading', href: '/copy-trading', icon: '📋' },
  { label: 'Risk Calculator', href: '/risk-calculator', icon: '🧮' },
  { label: 'Reports', href: '/reports', icon: '📑' },
];

export function Sidebar({ collapsed, onToggle }: { collapsed: boolean; onToggle: () => void }) {
  const pathname = usePathname();

  return (
    <aside
      className={cn(
        'flex flex-col h-full transition-all duration-300 overflow-hidden',
        collapsed ? 'w-14' : 'w-56'
      )}
      style={{
        background: '#0d1117',
        borderRight: '1px solid rgba(0,200,150,0.12)',
      }}
    >
      <div
        className="flex items-center gap-3 px-3 py-4 border-b"
        style={{ borderColor: 'rgba(0,200,150,0.12)' }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/logo.png"
          alt="logo"
          className="w-8 h-8 object-contain flex-shrink-0 rounded"
          onError={(e) => {
            const el = e.target as HTMLImageElement;
            el.style.display = 'none';
            const sibling = el.nextElementSibling as HTMLElement;
            if (sibling) sibling.style.display = 'flex';
          }}
        />
        <div
          className="w-8 h-8 rounded flex items-center justify-center text-[#00c896] font-black text-base flex-shrink-0"
          style={{ background: 'rgba(0,200,150,0.15)', display: 'none' }}
        >
          A
        </div>
        {!collapsed && (
          <div className="min-w-0">
            <p className="text-white font-bold text-xs truncate tracking-wider">AHMED SYN</p>
            <p className="text-[#00c896] text-[10px] truncate tracking-widest">TRADER</p>
          </div>
        )}
        <button
          className="ml-auto text-gray-500 hover:text-[#00c896] transition-colors flex-shrink-0"
          onClick={onToggle}
        >
          {collapsed ? (
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          ) : (
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          )}
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto py-2 space-y-0.5 px-1.5">
        {navItems.map((item) => {
          const active = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center gap-3 px-2.5 py-2 rounded-lg text-sm transition-all duration-150 group',
                active
                  ? 'text-[#00c896] font-semibold'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              )}
              style={
                active
                  ? { background: 'rgba(0,200,150,0.1)', boxShadow: 'inset 2px 0 0 #00c896' }
                  : undefined
              }
              title={collapsed ? item.label : undefined}
            >
              <span className="text-base flex-shrink-0 w-5 text-center">{item.icon}</span>
              {!collapsed && (
                <span className="truncate text-xs tracking-wide">{item.label}</span>
              )}
            </Link>
          );
        })}
      </nav>

      <div
        className="px-3 py-3 border-t"
        style={{ borderColor: 'rgba(0,200,150,0.12)' }}
      >
        {!collapsed ? (
          <div>
            <p className="text-[10px] text-gray-600 tracking-widest">AHMED SYN TRADER</p>
            <p className="text-[10px] text-gray-700">v2.1 · Powered by Deriv</p>
          </div>
        ) : (
          <span className="text-gray-600 text-xs">🔗</span>
        )}
      </div>
    </aside>
  );
}
