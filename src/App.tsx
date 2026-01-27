import { useImageEditor } from './hooks/useImageEditor';
import { Header } from './components/common/Header';
import { Footer } from './components/common/Footer';
import { Dropzone } from './components/editor/Dropzone';
import { EditorCanvas } from './components/editor/EditorCanvas';
import { StatsBar } from './components/editor/StatsBar';
import { ControlPanel } from './components/editor/ControlPanel';

export default function App() {
  const {
    image,
    isProcessing,
    activeTab,
    setActiveTab,
    crop,
    setCrop,
    rotation,
    setRotation,
    flip,
    setFlip,
    filters,
    updateFilters,
    resetFilters,
    width,
    setWidth,
    height,
    setHeight,
    quality,
    setQuality,
    targetType,
    setTargetType,
    handleFile,
    applyCrop,
    handleExport,
    resetEditor,
    applyPreset,
  } = useImageEditor();

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-zinc-950 text-zinc-100 font-sans selection:bg-indigo-500/30">
      <Header />

      <main className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Editor Preview */}
        <div className="lg:col-span-8 space-y-6">
          {!image ? (
            <Dropzone onFileSelect={handleFile} />
          ) : (
            <>
              <EditorCanvas 
                image={image}
                rotation={rotation}
                flip={flip}
                crop={crop}
                setCrop={setCrop}
                filters={filters}
                onApply={applyCrop}
                onReset={resetEditor}
              />
              <StatsBar 
                width={image.width}
                height={image.height}
                size={image.size}
                type={image.type}
              />
            </>
          )}
        </div>

        {/* Right Column: Controls */}
        <div className="lg:col-span-4 h-full">
          <div className={!image ? "opacity-50 pointer-events-none grayscale h-full" : "h-full"}>
            <ControlPanel 
              imagePreview={image?.preview}
              activeTab={activeTab}
              setActiveTab={setActiveTab}
              crop={crop}
              setCrop={setCrop}
              setRotation={setRotation}
              flip={flip}
              setFlip={setFlip}
              filters={filters}
              updateFilters={updateFilters}
              resetFilters={resetFilters}
              applyPreset={applyPreset}
              width={width}
              setWidth={setWidth}
              height={height}
              setHeight={setHeight}
              targetType={targetType}
              setTargetType={setTargetType}
              quality={quality}
              setQuality={setQuality}
              isProcessing={isProcessing}
              onExport={handleExport}
              imageDimensions={image ? { width: image.width, height: image.height } : { width: 0, height: 0 }}
            />
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
