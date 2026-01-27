import React from 'react';
import { formatFileSize } from '../../lib/image-utils';

interface StatsBarProps {
  width: number;
  height: number;
  size: number;
  type: string;
}

export const StatsBar: React.FC<StatsBarProps> = React.memo(({ width, height, size, type }) => {
  return (
    <div className="flex flex-wrap gap-8 p-6 bg-zinc-900/30 rounded-3xl border border-zinc-800/50 backdrop-blur-sm">
      <div className="flex-1 min-w-[120px]">
        <p className="text-[10px] uppercase tracking-widest text-zinc-500 font-black mb-1.5">Original Dimensions</p>
        <p className="text-lg font-bold text-zinc-200">{width} <span className="text-zinc-600 px-1">×</span> {height}</p>
      </div>
      <div className="flex-1 min-w-[120px]">
        <p className="text-[10px] uppercase tracking-widest text-zinc-500 font-black mb-1.5">Current Size</p>
        <p className="text-lg font-bold text-zinc-200">{formatFileSize(size)}</p>
      </div>
      <div className="flex-1 min-w-[120px]">
        <p className="text-[10px] uppercase tracking-widest text-zinc-500 font-black mb-1.5">Source Format</p>
        <p className="text-lg font-bold text-zinc-200">{type.split('/')[1].toUpperCase()}</p>
      </div>
    </div>
  );
});
