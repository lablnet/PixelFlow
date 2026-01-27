import React, { useRef } from 'react';
import { Upload } from 'lucide-react';

interface DropzoneProps {
  onFileSelect: (file: File) => void;
}

export const Dropzone: React.FC<DropzoneProps> = ({ onFileSelect }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onFileSelect(e.target.files[0]);
    }
  };

  return (
    <div 
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        if (e.dataTransfer.files[0]) onFileSelect(e.dataTransfer.files[0]);
      }}
      className="aspect-video bg-zinc-900/30 border-2 border-dashed border-zinc-800/80 rounded-[2.5rem] flex flex-col items-center justify-center gap-5 hover:border-indigo-500/40 hover:bg-zinc-900/50 transition-all group cursor-pointer"
      onClick={() => fileInputRef.current?.click()}
    >
      <div className="w-20 h-20 bg-zinc-800/50 rounded-3xl flex items-center justify-center group-hover:scale-110 transition-transform shadow-inner">
        <Upload className="text-zinc-500 group-hover:text-indigo-400 w-8 h-8" />
      </div>
      <div className="text-center">
        <p className="text-xl font-semibold text-zinc-300">Drop your masterpiece here</p>
        <p className="text-sm text-zinc-500 mt-1">PNG, JPG, or WebP • Secure Local Processing</p>
      </div>
      <input 
        type="file" 
        className="hidden" 
        ref={fileInputRef} 
        onChange={onFileChange}
        accept="image/*"
      />
    </div>
  );
};
