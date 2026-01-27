import { useState, useCallback } from 'react';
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
    const [activeTab, setActiveTab] = useState<'crop' | 'adjust' | 'settings'>('crop');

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
        });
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
                // Revoke old object URL
                URL.revokeObjectURL(image.preview);

                const nextFile = new File([processedBlob], `edited_${image.file.name}`, { type: image.type });
                handleFile(nextFile);

                // Reset transformations for the new base image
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
            // 1. First process with all editing settings
            const processedBlob = await getProcessedImg(
                image.preview,
                crop,
                rotation,
                flip,
                filters,
                targetType
            );

            if (!processedBlob) throw new Error('Failed to process image');

            // 2. Then compress the resulting blob
            const options = {
                maxSizeMB: quality, // browser-image-compression handles this via Web Worker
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
