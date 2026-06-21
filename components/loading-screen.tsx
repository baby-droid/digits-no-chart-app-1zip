'use client';

import { useEffect, useState } from 'react';

const WAVEFORM_HEIGHTS = Array.from({ length: 24 }, (_, i) =>
  Math.round(Math.abs(Math.sin((i / 24) * Math.PI * 2)) * 28 + 4)
);

export function LoadingScreen({ children }: { children: React.ReactNode }) {
  const [progress, setProgress] = useState(0);
  const [done, setDone] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    let current = 0;
    const interval = setInterval(() => {
      current += Math.random() * 12 + 4;
      if (current >= 100) {
        current = 100;
        setProgress(100);
        clearInterval(interval);
        setTimeout(() => setDone(true), 400);
      } else {
        setProgress(Math.round(current));
      }
    }, 120);
    return () => clearInterval(interval);
  }, []);

  if (!mounted) {
    return <>{children}</>;
  }

  return (
    <>
      {!done && (
        <div
          className="fixed inset-0 z-[9999] flex flex-col items-center justify-center"
          style={{ background: '#030712' }}
        >
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              backgroundImage:
                'linear-gradient(rgba(0,200,150,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(0,200,150,0.04) 1px, transparent 1px)',
              backgroundSize: '40px 40px',
            }}
          />

          <div className="relative flex flex-col items-center gap-8">
            <div className="relative">
              <div
                className="absolute inset-0 rounded-full blur-2xl animate-pulse"
                style={{ background: 'rgba(0,200,150,0.4)', transform: 'scale(1.4)' }}
              />
              <div
                className="relative w-24 h-24 rounded-full flex items-center justify-center border-2 border-[#00c896]"
                style={{ background: 'rgba(0,200,150,0.1)' }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/logo.png"
                  alt="Logo"
                  className="w-16 h-16 object-contain"
                  onError={(e) => {
                    const img = e.target as HTMLImageElement;
                    img.style.display = 'none';
                    const fallback = img.nextElementSibling as HTMLElement | null;
                    if (fallback) fallback.style.display = 'flex';
                  }}
                />
                <span
                  className="absolute text-3xl font-black text-[#00c896] hidden items-center justify-center"
                >
                  A
                </span>
              </div>
            </div>

            <div className="text-center">
              <h1
                className="text-4xl font-black tracking-[0.3em] text-white mb-1"
                style={{ textShadow: '0 0 30px rgba(0,200,150,0.6)' }}
              >
                DIGIT KILLER
              </h1>
              <p className="text-[#00c896] text-sm tracking-[0.2em] font-medium">
                AHMED SYN TRADER · AI TRADING SYSTEM
              </p>
            </div>

            <p className="text-gray-400 text-sm tracking-widest">
              Trade With The Best · Win Easy
            </p>

            <div className="w-72">
              <div className="flex justify-between text-xs text-gray-500 mb-2">
                <span>SYSTEM LOADING</span>
                <span className="text-[#00c896] font-bold">{progress}%</span>
              </div>
              <div className="h-1.5 bg-gray-800 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-150"
                  style={{
                    width: `${progress}%`,
                    background: 'linear-gradient(90deg, #00c896, #00e5b0)',
                    boxShadow: '0 0 8px rgba(0,200,150,0.8)',
                  }}
                />
              </div>
              {progress === 100 && (
                <p className="text-center text-[#00c896] text-xs mt-2 tracking-widest font-semibold">
                  SYSTEM READY 100%
                </p>
              )}
            </div>

            <div className="flex gap-1 items-end h-8">
              {WAVEFORM_HEIGHTS.map((h, i) => (
                <div
                  key={i}
                  className="w-1 rounded-full"
                  style={{ background: 'rgba(0,200,150,0.6)', height: `${h}px` }}
                />
              ))}
            </div>
          </div>

          <p className="absolute bottom-6 text-gray-600 text-xs tracking-widest">
            Made by AHMED SYN TRADER
          </p>
        </div>
      )}
      <div
        style={{
          opacity: done ? 1 : 0,
          transition: 'opacity 0.4s',
          visibility: done ? 'visible' : 'hidden',
          height: done ? 'auto' : 0,
          overflow: done ? 'visible' : 'hidden',
        }}
      >
        {children}
      </div>
    </>
  );
}
