import React from 'react';

export const Header: React.FC = React.memo(() => {
  return (
    <header className="w-full max-w-6xl flex justify-between items-center mb-8">
      <div className="flex items-center gap-3">
        <div className="w-16 h-16">
          <img src="/logo.png" alt="PixelFlow Logo" className="w-full h-full object-contain" />
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">PixelFlow</h1>
          <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">In-Browser Image Engine</p>
        </div>
      </div>
      <div className="flex gap-4">
        <button 
          className="px-4 py-2 text-zinc-400 hover:text-white transition-colors flex items-center gap-2 group"
          onClick={() => window.open('https://github.com/lablnet/PixelFlow', '_blank')}
        >
          Github <span className="text-zinc-600 group-hover:translate-x-1 transition-transform">→</span>
        </button>
      </div>
    </header>
  );
});
