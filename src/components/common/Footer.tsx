import React from 'react';

export const Footer: React.FC = React.memo(() => {
  return (
    <footer className="w-full max-w-6xl mt-12 py-8 border-t border-zinc-900 flex flex-col md:flex-row justify-between gap-8 text-zinc-500">
      <div className="flex gap-12">
        <div className="space-y-2">
          <p className="text-[10px] font-black text-zinc-700 uppercase tracking-widest">Privacy Engine</p>
          <p className="text-xs font-medium leading-relaxed">Images never leave your machine.<br/>Processing happens in zero-knowledge.</p>
        </div>
        <div className="space-y-2">
          <p className="text-[10px] font-black text-zinc-700 uppercase tracking-widest">Engine Power</p>
          <p className="text-xs font-medium leading-relaxed">Canvas API + WebWorkers<br/>Vite / React 19 / Tailwind</p>
        </div>
      </div>
      <div className="flex items-end">
        <p className="text-[10px] font-black text-zinc-800 uppercase tracking-widest">PixelFlow v1.1 • By <a href="https://lablnet.com" target='blank'>Muhammad Umer Farooq</a></p>
      </div>
    </footer>
  );
});
