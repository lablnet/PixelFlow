import React from 'react';
import { 
  Crop, 
  Palette, 
  Settings2, 
  RotateCw, 
  FlipHorizontal, 
  FlipVertical, 
  Sun, 
  Contrast as ContrastIcon, 
  Palette as PaletteIcon,
  Wind,
  Zap,
  Droplets,
  Undo2,
  Monitor,
  FileImage,
  Download,
  Loader2,
  ChevronDown,
  ChevronUp,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Thermometer,
  Layers
} from 'lucide-react';
import { Slider, cn } from '../ui/Slider';
import { type CropArea } from '../../lib/image-utils';

interface ControlPanelProps {
  imagePreview?: string;
  activeTab: 'crop' | 'adjust' | 'filters' | 'settings';
  setActiveTab: (tab: 'crop' | 'adjust' | 'filters' | 'settings') => void;
  crop: CropArea;
  setCrop: (crop: CropArea | ((prev: CropArea) => CropArea)) => void;
  setRotation: (rotation: (r: number) => number) => void;
  flip: { horizontal: boolean; vertical: boolean };
  setFlip: (flip: (f: { horizontal: boolean; vertical: boolean }) => { horizontal: boolean; vertical: boolean }) => void;
  filters: any;
  updateFilters: (filters: any) => void;
  resetFilters: () => void;
  applyPreset: (preset: string) => void;
  width: number | '';
  setWidth: (w: number | '') => void;
  height: number | '';
  setHeight: (h: number | '') => void;
  targetType: string;
  setTargetType: (t: string) => void;
  quality: number;
  setQuality: (q: number) => void;
  isProcessing: boolean;
  onExport: () => void;
  imageDimensions: { width: number; height: number };
}

export const ControlPanel: React.FC<ControlPanelProps> = ({
  imagePreview,
  activeTab,
  setActiveTab,
  crop,
  setCrop,
  setRotation,
  flip,
  setFlip,
  filters,
  updateFilters,
  resetFilters,
  applyPreset,
  width,
  setWidth,
  height,
  setHeight,
  targetType,
  setTargetType,
  quality,
  setQuality,
  isProcessing,
  onExport,
}) => {
  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-[2rem] overflow-hidden sticky top-6 shadow-2xl transition-all h-full">
      <div className="flex border-b border-zinc-800 p-2 gap-1 bg-black/20">
        {[
          { id: 'crop', icon: Crop, label: 'Crop' },
          { id: 'adjust', icon: Palette, label: 'Tune' },
          { id: 'filters', icon: Sparkles, label: 'FX' },
          { id: 'settings', icon: Settings2, label: 'Finish' },
        ].map((tab) => (
          <button 
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={cn(
              "flex-1 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2",
              activeTab === tab.id ? "bg-zinc-800 text-white shadow-inner" : "text-zinc-500 hover:text-zinc-300"
            )}
          >
            <tab.icon size={14} /> {tab.label}
          </button>
        ))}
      </div>

      <div className="p-6 space-y-8 max-h-[calc(100vh-12rem)] overflow-y-auto custom-scrollbar">
        {activeTab === 'crop' && (
          <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-300">
            <section className="space-y-6">
              <label className="text-xs font-black uppercase tracking-widest text-zinc-500 flex items-center gap-2">
                <Crop size={14} className="text-indigo-400" /> Selective Trimming
              </label>
              <div className="space-y-4">
                <Slider label="Trim Top" icon={<ChevronUp size={14} />} value={crop.top} onChange={(v) => setCrop(p => ({ ...p, top: v }))} min={0} max={100} unit="%" />
                <Slider label="Trim Bottom" icon={<ChevronDown size={14} />} value={crop.bottom} onChange={(v) => setCrop(p => ({ ...p, bottom: v }))} min={0} max={100} unit="%" />
                <Slider label="Trim Left" icon={<ChevronLeft size={14} />} value={crop.left} onChange={(v) => setCrop(p => ({ ...p, left: v }))} min={0} max={100} unit="%" />
                <Slider label="Trim Right" icon={<ChevronRight size={14} />} value={crop.right} onChange={(v) => setCrop(p => ({ ...p, right: v }))} min={0} max={100} unit="%" />
              </div>
              <button 
                onClick={() => setCrop({ top: 0, bottom: 0, left: 0, right: 0 })}
                className="w-full py-2 bg-zinc-950 border border-zinc-800 rounded-lg text-[10px] font-bold uppercase text-zinc-500 hover:bg-zinc-800 transition-colors"
              >
                Reset Selection
              </button>
            </section>

            <section className="space-y-4">
              <label className="text-xs font-black uppercase tracking-widest text-zinc-500 flex items-center gap-2">
                <RotateCw size={14} className="text-indigo-400" /> Transform
              </label>
              <div className="flex gap-2">
                <button onClick={() => setRotation((r: number) => (r + 90) % 360)} className="flex-1 p-3 bg-zinc-950 border border-zinc-800 rounded-xl hover:bg-zinc-800 transition-colors flex flex-col items-center gap-2 group">
                  <RotateCw size={18} className="text-zinc-400 group-hover:rotate-90 transition-transform duration-500" />
                  <span className="text-[10px] font-bold uppercase text-zinc-500">Rotate</span>
                </button>
                <button onClick={() => setFlip((f: any) => ({ ...f, horizontal: !f.horizontal }))} className={cn("flex-1 p-3 border rounded-xl transition-all flex flex-col items-center gap-2", flip.horizontal ? "bg-indigo-600/10 border-indigo-500/50" : "bg-zinc-950 border-zinc-800 hover:bg-zinc-800")}>
                  <FlipHorizontal size={18} className={flip.horizontal ? "text-indigo-400" : "text-zinc-400"} />
                  <span className="text-[10px] font-bold uppercase text-zinc-500">Flip H</span>
                </button>
                <button onClick={() => setFlip((f: any) => ({ ...f, vertical: !f.vertical }))} className={cn("flex-1 p-3 border rounded-xl transition-all flex flex-col items-center gap-2", flip.vertical ? "bg-indigo-600/10 border-indigo-500/50" : "bg-zinc-950 border-zinc-800 hover:bg-zinc-800")}>
                  <FlipVertical size={18} className={flip.vertical ? "text-indigo-400" : "text-zinc-400"} />
                  <span className="text-[10px] font-bold uppercase text-zinc-500">Flip V</span>
                </button>
              </div>
            </section>
          </div>
        )}

        {activeTab === 'adjust' && (
          <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-300">
            <Slider label="Brightness" icon={<Sun size={14} className="text-indigo-400" />} value={filters.brightness} onChange={(v) => updateFilters({ brightness: v })} min={0} max={200} />
            <Slider label="Contrast" icon={<ContrastIcon size={14} className="text-indigo-400" />} value={filters.contrast} onChange={(v) => updateFilters({ contrast: v })} min={0} max={200} />
            <Slider label="Saturation" icon={<PaletteIcon size={14} className="text-indigo-400" />} value={filters.saturation} onChange={(v) => updateFilters({ saturation: v })} min={0} max={200} />
            <Slider label="Temperature" icon={<Thermometer size={14} className="text-pink-400" />} value={filters.temperature} onChange={(v) => updateFilters({ temperature: v })} min={-100} max={100} />
            
            <div className="h-px bg-zinc-800/50 my-4" />
            
            <Slider label="Grayscale" icon={<Wind size={14} className="text-indigo-400" />} value={filters.grayscale} onChange={(v) => updateFilters({ grayscale: v })} min={0} max={100} />
            <Slider label="Sepia" icon={<Zap size={14} className="text-indigo-400" />} value={filters.sepia} onChange={(v) => updateFilters({ sepia: v })} min={0} max={100} />
            <Slider label="Blur" icon={<Droplets size={14} className="text-indigo-400" />} value={filters.blur} onChange={(v) => updateFilters({ blur: v })} min={0} max={20} unit="px" />
            
            <button onClick={resetFilters} className="w-full py-3 bg-zinc-950 border border-zinc-800 rounded-xl text-[10px] font-black uppercase tracking-widest text-zinc-500 hover:bg-zinc-800 transition-colors flex items-center justify-center gap-2">
              <Undo2 size={14} /> Reset Adjustments
            </button>
          </div>
        )}

        {activeTab === 'filters' && (
          <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-300">
            <section className="space-y-4">
              <label className="text-xs font-black uppercase tracking-widest text-zinc-500 flex items-center gap-2">
                <Sparkles size={14} className="text-indigo-400" /> Creative Styles
              </label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: 'vivid', label: 'Vivid', filter: 'saturate(1.5) contrast(1.2)' },
                  { id: 'mono', label: 'Mono', filter: 'grayscale(1) contrast(1.1)' },
                  { id: 'vintage', label: 'Vintage', filter: 'sepia(0.5) contrast(0.9) hue-rotate(10deg)' },
                  { id: 'retro', label: 'Retro', filter: 'saturate(0.8) sepia(0.3)' },
                  { id: 'dramatic', label: 'Dramatic', filter: 'contrast(1.5) brightness(0.9)' },
                  { id: 'cyber', label: 'Cyber', filter: 'hue-rotate(280deg) saturate(1.8) contrast(1.2)' },
                ].map((preset) => (
                  <button
                    key={preset.id}
                    onClick={() => applyPreset(preset.id)}
                    className="p-3 bg-zinc-950 border border-zinc-800 rounded-xl hover:border-indigo-500 transition-all text-xs font-bold text-zinc-400 hover:text-white text-left group"
                  >
                    <div className="w-full aspect-video bg-zinc-900 rounded-lg mb-2 overflow-hidden group-hover:scale-105 transition-transform relative">
                      {imagePreview ? (
                        <div 
                          className="absolute inset-0 bg-cover bg-center transition-all"
                          style={{ 
                            backgroundImage: `url(${imagePreview})`,
                            filter: preset.filter
                          }}
                        />
                      ) : (
                        <div className="absolute inset-0 bg-zinc-800" />
                      )}
                    </div>
                    {preset.label}
                  </button>
                ))}
              </div>
            </section>

            <section className="space-y-6">
              <label className="text-xs font-black uppercase tracking-widest text-zinc-500 flex items-center gap-2">
                <Layers size={14} className="text-indigo-400" /> Advanced FX
              </label>
              <Slider label="Vignette" icon={<div className="w-3 h-3 rounded-full border-2 border-indigo-400" />} value={filters.vignette} onChange={(v) => updateFilters({ vignette: v })} min={0} max={100} />
              <Slider label="Grain / Noise" icon={<Wind size={14} />} value={filters.noise} onChange={(v) => updateFilters({ noise: v })} min={0} max={100} />
              <Slider label="Pixelate" icon={<Layers size={14} />} value={filters.pixelate} onChange={(v) => updateFilters({ pixelate: v })} min={0} max={100} />
            </section>
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-300">
            <section className="space-y-4">
              <label className="text-xs font-black uppercase tracking-widest text-zinc-500 flex items-center gap-2">
                <Monitor size={14} className="text-indigo-400" /> Export Scale
              </label>
              <div className="grid grid-cols-2 gap-3">
                <div className="relative">
                  <input type="number" value={width} onChange={(e) => setWidth(e.target.value ? Number(e.target.value) : '')} className="w-full bg-zinc-950 border border-zinc-800 rounded-xl pl-3 pr-8 py-3 text-sm font-bold focus:border-indigo-500 outline-none transition-colors" placeholder="Width" />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-zinc-600">W</span>
                </div>
                <div className="relative">
                  <input type="number" value={height} onChange={(e) => setHeight(e.target.value ? Number(e.target.value) : '')} className="w-full bg-zinc-950 border border-zinc-800 rounded-xl pl-3 pr-8 py-3 text-sm font-bold focus:border-indigo-500 outline-none transition-colors" placeholder="Height" />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-zinc-600">H</span>
                </div>
              </div>
            </section>

            <section className="space-y-4">
              <label className="text-xs font-black uppercase tracking-widest text-zinc-500 flex items-center gap-2">
                <FileImage size={14} className="text-indigo-400" /> Output Format
              </label>
              <div className="grid grid-cols-3 gap-2">
                {['image/jpeg', 'image/png', 'image/webp'].map((format) => (
                  <button key={format} onClick={() => setTargetType(format)} className={cn("py-3 text-[10px] font-black rounded-xl border transition-all uppercase tracking-widest", targetType === format ? "bg-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-600/20" : "bg-zinc-950 border-zinc-800 text-zinc-500 hover:border-zinc-700 hover:text-zinc-300")}>
                    {format.split('/')[1]}
                  </button>
                ))}
              </div>
            </section>

            <Slider label="Quality" value={Math.round(quality * 100)} onChange={(v) => setQuality(v / 100)} min={10} max={100} icon={<RotateCw size={14} className="text-indigo-400" />} />

            <button onClick={onExport} disabled={isProcessing} className="w-full h-14 bg-indigo-600 hover:bg-indigo-500 disabled:bg-zinc-800 disabled:text-zinc-500 rounded-2xl flex items-center justify-center gap-3 font-black text-sm uppercase tracking-widest transition-all shadow-xl shadow-indigo-600/20 active:scale-[0.98] mt-4">
              {isProcessing ? <><Loader2 className="animate-spin" size={20} /> Optimizing...</> : <><Download size={20} /> Export Master</>}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
