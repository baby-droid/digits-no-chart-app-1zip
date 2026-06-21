'use client';

import { useState, useRef, useEffect } from 'react';

export function RiskDisclaimer() {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [initialized, setInitialized] = useState(false);
  const dragging = useRef(false);
  const offset = useRef({ x: 0, y: 0 });
  const btnRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setPos({ x: window.innerWidth - 80, y: window.innerHeight - 80 });
    setInitialized(true);
  }, []);

  const onMouseDown = (e: React.MouseEvent) => {
    dragging.current = true;
    offset.current = {
      x: e.clientX - pos.x,
      y: e.clientY - pos.y,
    };
    e.preventDefault();
  };

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      if (!dragging.current) return;
      setPos({
        x: Math.max(0, Math.min(window.innerWidth - 56, e.clientX - offset.current.x)),
        y: Math.max(0, Math.min(window.innerHeight - 56, e.clientY - offset.current.y)),
      });
    };
    const onUp = () => {
      dragging.current = false;
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
  }, []);

  if (!initialized) return null;

  return (
    <>
      <div
        ref={btnRef}
        onMouseDown={onMouseDown}
        onClick={() => setOpen((v) => !v)}
        className="fixed z-[1000] w-14 h-14 rounded-full flex items-center justify-center cursor-grab active:cursor-grabbing select-none shadow-lg"
        style={{
          left: pos.x,
          top: pos.y,
          background: 'linear-gradient(135deg, #dc2626, #991b1b)',
          border: '2px solid rgba(220,38,38,0.6)',
          boxShadow: '0 0 20px rgba(220,38,38,0.4)',
        }}
        title="Risk Disclaimer (drag me)"
      >
        <span className="text-white font-black text-xs text-center leading-tight">
          ⚠️<br />RISK
        </span>
      </div>

      {open && (
        <div
          className="fixed z-[999] rounded-xl border p-5 max-w-sm shadow-2xl"
          style={{
            left: Math.max(8, Math.min(window.innerWidth - 360, pos.x - 280)),
            top: Math.max(8, pos.y - 260),
            background: '#0d1117',
            borderColor: 'rgba(220,38,38,0.4)',
          }}
        >
          <div className="flex items-center gap-2 mb-3">
            <span className="text-red-500 text-lg">⚠️</span>
            <h3 className="text-red-400 font-bold tracking-wide text-sm">RISK DISCLAIMER</h3>
            <button
              className="ml-auto text-gray-500 hover:text-white text-lg leading-none"
              onClick={() => setOpen(false)}
            >
              ×
            </button>
          </div>
          <p className="text-gray-400 text-xs leading-relaxed">
            Trading derivatives carries a high level of risk and may not be suitable for all
            investors. You may lose some or all of your invested capital. Please ensure you fully
            understand the risks involved and seek independent advice if necessary.
          </p>
          <p className="text-gray-500 text-xs mt-3">
            Past performance is not indicative of future results. This platform is for
            informational and entertainment purposes only. Always trade responsibly.
          </p>
          <p className="text-[#00c896] text-xs mt-3 font-semibold">
            Made by AHMED SYN TRADER · Trade With The Best
          </p>
        </div>
      )}
    </>
  );
}
