import { useState, useCallback, useEffect } from 'react';
import { getProcessedImg, compressAndResizeImage, type CropArea } from '../lib/image-utils';

export interface ImageState {
    file: File;
    preview: string;
    width: number;
    height: number;
    size: number;
    type: string;
}

export const useImageEditor = () => {
    const [image, setImage] = useState<ImageState | null>(null);
    const [isProcessing, setIsProcessing] = useState(false);
    const [activeTab, setActiveTab] = useState<'crop' | 'adjust' | 'filters' | 'settings'>('crop');

    // Auto-cleanup preview URLs to prevent memory leaks
    useEffect(() => {
        return () => {
            if (image?.preview) {
                URL.revokeObjectURL(image.preview);
            }
        };
    }, [image?.preview]);

    // Transformation State
    const [zoom, setZoom] = useState(1);
    const [rotation, setRotation] = useState(0);
    const [flip, setFlip] = useState({ horizontal: false, vertical: false });

    // Custom Manual Crop State (Percentage based)
    const [crop, setCrop] = useState<CropArea>({
        top: 0,
        bottom: 0,
        left: 0,
        right: 0,
    });

    // Adjustments State
    const [filters, setFilters] = useState({
        brightness: 100,
        contrast: 100,
        saturation: 100,
        grayscale: 0,
        sepia: 0,
        blur: 0,
        hueRotate: 0,
        vignette: 0,
        noise: 0,
        temperature: 0,
        pixelate: 0,
    });

    // Export Settings
    const [width, setWidth] = useState<number | ''>('');
    const [height, setHeight] = useState<number | ''>('');
    const [quality, setQuality] = useState(0.8);
    const [targetType, setTargetType] = useState('image/jpeg');

    const updateFilters = (newFilters: Partial<typeof filters>) => {
        setFilters(prev => ({ ...prev, ...newFilters }));
    };

    const resetFilters = () => {
        setFilters({
            brightness: 100,
            contrast: 100,
            saturation: 100,
            grayscale: 0,
            sepia: 0,
            blur: 0,
            hueRotate: 0,
            vignette: 0,
            noise: 0,
            temperature: 0,
            pixelate: 0,
        });
    };

    const applyPreset = (preset: string) => {
        resetFilters();
        switch (preset) {
            case 'vivid':
                updateFilters({ saturation: 150, contrast: 120 });
                break;
            case 'mono':
                updateFilters({ grayscale: 100, contrast: 110 });
                break;
            case 'vintage':
                updateFilters({ sepia: 50, contrast: 90, temperature: 20 });
                break;
            case 'retro':
                updateFilters({ saturation: 80, sepia: 30, noise: 15, vignette: 30 });
                break;
            case 'dramatic':
                updateFilters({ contrast: 150, brightness: 90, vignette: 50 });
                break;
            case 'cyber':
                updateFilters({ hueRotate: 280, saturation: 180, contrast: 120 });
                break;
        }
    };

    const handleFile = useCallback((file: File) => {
        const reader = new FileReader();
        reader.onload = () => {
            const img = new Image();
            img.onload = () => {
                const previewUrl = URL.createObjectURL(file);
                setImage({
                    file,
                    preview: previewUrl,
                    width: img.width,
                    height: img.height,
                    size: file.size,
                    type: file.type,
                });
                setWidth(img.width);
                setHeight(img.height);
            };
            img.src = reader.result as string;
        };
        reader.readAsDataURL(file);
    }, []);

    const applyCrop = async () => {
        if (!image) return;
        setIsProcessing(true);
        try {
            const processedBlob = await getProcessedImg(
                image.preview,
                crop,
                rotation,
                flip,
                filters,
                image.type
            );
            if (processedBlob) {
                URL.revokeObjectURL(image.preview);
                const nextFile = new File([processedBlob], `edited_${image.file.name}`, { type: image.type });
                handleFile(nextFile);
                setRotation(0);
                setFlip({ horizontal: false, vertical: false });
                setCrop({ top: 0, bottom: 0, left: 0, right: 0 });
                resetFilters();
            }
        } catch (e) {
            console.error(e);
        } finally {
            setIsProcessing(false);
        }
    };

    const handleExport = async () => {
        if (!image) return;
        setIsProcessing(true);
        try {
            const processedBlob = await getProcessedImg(
                image.preview,
                crop,
                rotation,
                flip,
                filters,
                targetType
            );
            if (!processedBlob) throw new Error('Failed to process image');
            const options = {
                maxSizeMB: quality,
                maxWidthOrHeight: Math.max(Number(width) || image.width, Number(height) || image.height),
                fileType: targetType,
                useWebWorker: true,
            };
            const compressedBlob = await compressAndResizeImage(processedBlob, options);
            const fileName = `pixelflow_${image.file.name.split('.')[0]}.${targetType.split('/')[1]}`;
            const compressedFile = new File([compressedBlob], fileName, { type: targetType });
            const url = URL.createObjectURL(compressedFile);
            const link = document.createElement('a');
            link.href = url;
            link.download = compressedFile.name;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);
        } catch (e) {
            console.error(e);
        } finally {
            setIsProcessing(false);
        }
    };

    const resetEditor = () => {
        if (image?.preview) URL.revokeObjectURL(image.preview);
        setImage(null);
        setRotation(0);
        setFlip({ horizontal: false, vertical: false });
        resetFilters();
        setZoom(1);
        setCrop({ top: 0, bottom: 0, left: 0, right: 0 });
    };

    return {
        image,
        isProcessing,
        activeTab,
        setActiveTab,
        crop,
        setCrop,
        zoom,
        setZoom,
        rotation,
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
        quality,
        setQuality,
        targetType,
        setTargetType,
        handleFile,
        applyCrop,
        handleExport,
        resetEditor,
    };
};
