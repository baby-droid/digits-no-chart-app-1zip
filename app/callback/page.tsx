'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function CallbackPage() {
  const router = useRouter();

  useEffect(() => {
    const timer = setTimeout(() => {
      router.replace('/');
    }, 2000);
    return () => clearTimeout(timer);
  }, [router]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-[#030712]">
      <div className="flex flex-col items-center gap-6">
        <div className="w-16 h-16 rounded-full border-4 border-[#00c896] border-t-transparent animate-spin" />
        <p className="text-[#00c896] text-lg font-semibold tracking-widest animate-pulse">
          LOGGING IN…
        </p>
        <p className="text-gray-500 text-sm">Connecting to Deriv · Please wait</p>
      </div>
    </div>
  );
}
