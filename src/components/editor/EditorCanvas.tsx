import React, { useRef, useState, useEffect, useCallback } from 'react';
import { Crop, Trash2 } from 'lucide-react';
import { type ImageState } from '../../hooks/useImageEditor';
import { type CropArea } from '../../lib/image-utils';

interface EditorCanvasProps {
  image: ImageState;
  rotation: number;
  flip: { horizontal: boolean; vertical: boolean };
  crop: CropArea;
  setCrop: (crop: CropArea | ((prev: CropArea) => CropArea)) => void;
  filters: {
    brightness: number;
    contrast: number;
    saturation: number;
    grayscale: number;
    sepia: number;
    blur: number;
    hueRotate: number;
    vignette: number;
    noise: number;
    temperature: number;
    pixelate: number;
  };
  onApply: () => void;
  onReset: () => void;
}

type DragHandle = 'tl' | 'tr' | 'bl' | 'br' | 't' | 'b' | 'l' | 'r';

export const EditorCanvas: React.FC<EditorCanvasProps> = ({
  image,
  rotation,
  flip,
  crop,
  setCrop,
  filters,
  onApply,
  onReset,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [activeHandle, setActiveHandle] = useState<DragHandle | null>(null);

  const isDraggingBox = useRef(false);
  const lastPos = useRef({ x: 0, y: 0 });
  const frameId = useRef<number | null>(null);

  const handleMouseDown = (e: React.MouseEvent, handle: DragHandle | 'box') => {
    e.preventDefault();
    e.stopPropagation();
    if (handle === 'box') {
      isDraggingBox.current = true;
    } else {
      setActiveHandle(handle);
    }
    lastPos.current = { x: e.clientX, y: e.clientY };
  };

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!activeHandle && !isDraggingBox.current) return;
    if (frameId.current) return;

    frameId.current = requestAnimationFrame(() => {
      frameId.current = null;
      if (!containerRef.current) return;

      const rect = containerRef.current.getBoundingClientRect();
      const dx = ((e.clientX - lastPos.current.x) / rect.width) * 100;
      const dy = ((e.clientY - lastPos.current.y) / rect.height) * 100;
      lastPos.current = { x: e.clientX, y: e.clientY };

      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;

      setCrop(prev => {
        const next = { ...prev };

        if (isDraggingBox.current) {
          const moveX = Math.max(-prev.left, Math.min(dx, prev.right));
          const moveY = Math.max(-prev.top, Math.min(dy, prev.bottom));
          next.left += moveX;
          next.right -= moveX;
          next.top += moveY;
          next.bottom -= moveY;
          return next;
        }

        switch (activeHandle) {
          case 'tl':
            next.top = Math.max(0, Math.min(y, 100 - prev.bottom));
            next.left = Math.max(0, Math.min(x, 100 - prev.right));
            break;
          case 'tr':
            next.top = Math.max(0, Math.min(y, 100 - prev.bottom));
            next.right = Math.max(0, Math.min(100 - x, 100 - prev.left));
            break;
          case 'bl':
            next.bottom = Math.max(0, Math.min(100 - y, 100 - prev.top));
            next.left = Math.max(0, Math.min(x, 100 - prev.right));
            break;
          case 'br':
            next.bottom = Math.max(0, Math.min(100 - y, 100 - prev.top));
            next.right = Math.max(0, Math.min(100 - x, 100 - prev.left));
            break;
          case 't':
            next.top = Math.max(0, Math.min(y, 100 - prev.bottom));
            break;
          case 'b':
            next.bottom = Math.max(0, Math.min(100 - y, 100 - prev.top));
            break;
          case 'l':
            next.left = Math.max(0, Math.min(x, 100 - prev.right));
            break;
          case 'r':
            next.right = Math.max(0, Math.min(100 - x, 100 - prev.left));
            break;
        }
        return next;
      });
    });
  }, [activeHandle]);

  const handleMouseUp = useCallback(() => {
    setActiveHandle(null);
    isDraggingBox.current = false;
    if (frameId.current) {
      cancelAnimationFrame(frameId.current);
      frameId.current = null;
    }
  }, []);

  useEffect(() => {
    if (activeHandle) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    } else {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    }
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [activeHandle, handleMouseMove, handleMouseUp]);

  return (
    <div className="relative group overflow-hidden rounded-[2.5rem] bg-zinc-900 border border-zinc-800 shadow-2xl flex items-center justify-center min-h-[600px] p-10 select-none">
      <div 
        ref={containerRef}
        className="relative inline-block max-w-full max-h-[600px] overflow-hidden"
      >
        {/* Base Image with CSS filters for preview */}
        <img
          src={image.preview}
          alt="Original"
          className="max-w-full max-h-[600px] object-contain transition-all duration-300 pointer-events-none"
          style={{
            filter: [
              `brightness(${filters.brightness}%)`,
              `contrast(${filters.contrast}%)`,
              `saturate(${filters.saturation}%)`,
              `grayscale(${filters.grayscale}%)`,
              `sepia(${filters.sepia}%)`,
              `blur(${filters.blur}px)`,
              `hue-rotate(${filters.hueRotate + (filters.temperature * 0.5)}deg)`
            ].join(' '),
            transform: `rotate(${rotation}deg) scaleX(${flip.horizontal ? -1 : 1}) scaleY(${flip.vertical ? -1 : 1})`,
          }}
        />

        {/* CSS Layers for Complex Filters (Vignette & Noise) */}
        <div 
          className="absolute inset-0 pointer-events-none"
          style={{
            background: `radial-gradient(circle, transparent 50%, rgba(0,0,0,${filters.vignette / 100}) 100%)`,
            transform: `rotate(${rotation}deg) scaleX(${flip.horizontal ? -1 : 1}) scaleY(${flip.vertical ? -1 : 1})`,
          }}
        />
        
        {/* Simple CSS-based Noise Texture Overlay for Preview */}
        {filters.noise > 0 && (
          <div 
            className="absolute inset-0 pointer-events-none opacity-[0.05] contrast-150 brightness-100"
            style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
              transform: `rotate(${rotation}deg) scaleX(${flip.horizontal ? -1 : 1}) scaleY(${flip.vertical ? -1 : 1})`,
              mixBlendMode: 'overlay'
            }}
          />
        )}

        {/* Manual Crop Visual Overlay */}
        <div 
          className="absolute inset-0 cursor-crosshair"
          style={{
            transform: `rotate(${rotation}deg) scaleX(${flip.horizontal ? -1 : 1}) scaleY(${flip.vertical ? -1 : 1})`,
          }}
        >
          <div className="absolute top-0 left-0 right-0 bg-black/60 pointer-events-none" style={{ height: `${crop.top}%` }} />
          <div className="absolute bottom-0 left-0 right-0 bg-black/60 pointer-events-none" style={{ height: `${crop.bottom}%` }} />
          <div className="absolute top-0 bottom-0 left-0 bg-black/60 pointer-events-none" style={{ 
            width: `${crop.left}%`,
            top: `${crop.top}%`,
            bottom: `${crop.bottom}%`
          }} />
          <div className="absolute top-0 bottom-0 right-0 bg-black/60 pointer-events-none" style={{ 
            width: `${crop.right}%`,
            top: `${crop.top}%`,
            bottom: `${crop.bottom}%`
          }} />

          {/* Selection Box */}
          <div 
            onMouseDown={(e) => handleMouseDown(e, 'box')}
            className="absolute border-2 border-indigo-500 border-dashed transition-none cursor-move"
            style={{
              top: `${crop.top}%`,
              bottom: `${crop.bottom}%`,
              left: `${crop.left}%`,
              right: `${crop.right}%`,
            }}
          >
            {/* Handles */}
            <div onMouseDown={(e) => handleMouseDown(e, 't')} className="absolute -top-1 left-0 right-0 h-2 cursor-ns-resize hover:bg-indigo-500/30 transition-colors" />
            <div onMouseDown={(e) => handleMouseDown(e, 'b')} className="absolute -bottom-1 left-0 right-0 h-2 cursor-ns-resize hover:bg-indigo-500/30 transition-colors" />
            <div onMouseDown={(e) => handleMouseDown(e, 'l')} className="absolute top-0 bottom-0 -left-1 w-2 cursor-ew-resize hover:bg-indigo-500/30 transition-colors" />
            <div onMouseDown={(e) => handleMouseDown(e, 'r')} className="absolute top-0 bottom-0 -right-1 w-2 cursor-ew-resize hover:bg-indigo-500/30 transition-colors" />

            <div onMouseDown={(e) => handleMouseDown(e, 'tl')} className="absolute -top-2 -left-2 w-4 h-4 bg-indigo-500 rounded-full cursor-nwse-resize shadow-lg hover:scale-125 transition-transform" />
            <div onMouseDown={(e) => handleMouseDown(e, 'tr')} className="absolute -top-2 -right-2 w-4 h-4 bg-indigo-500 rounded-full cursor-nesw-resize shadow-lg hover:scale-125 transition-transform" />
            <div onMouseDown={(e) => handleMouseDown(e, 'bl')} className="absolute -bottom-2 -left-2 w-4 h-4 bg-indigo-500 rounded-full cursor-nesw-resize shadow-lg hover:scale-125 transition-transform" />
            <div onMouseDown={(e) => handleMouseDown(e, 'br')} className="absolute -bottom-2 -right-2 w-4 h-4 bg-indigo-500 rounded-full cursor-nwse-resize shadow-lg hover:scale-125 transition-transform" />
            
            <div className="absolute inset-0 pointer-events-none opacity-20">
              <div className="absolute top-1/3 left-0 right-0 h-px bg-white" />
              <div className="absolute top-2/3 left-0 right-0 h-px bg-white" />
              <div className="absolute left-1/3 top-0 bottom-0 w-px bg-white" />
              <div className="absolute left-2/3 top-0 bottom-0 w-px bg-white" />
            </div>
          </div>
        </div>
      </div>
      
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2 bg-black/60 backdrop-blur-xl p-2 rounded-2xl border border-white/10 shadow-2xl z-10">
        <button 
          onClick={onApply}
          className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 rounded-xl text-sm font-bold transition-all flex items-center gap-2 shadow-lg shadow-indigo-600/20 active:scale-95"
        >
          <Crop size={18} /> Apply Changes
        </button>
        <button 
          onClick={onReset}
          className="px-5 py-2.5 hover:bg-red-500/20 text-red-400 rounded-xl text-sm font-bold transition-all flex items-center gap-2 active:scale-95"
        >
          <Trash2 size={18} /> Reset
        </button>
      </div>
    </div>
  );
};
