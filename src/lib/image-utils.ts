import imageCompression from 'browser-image-compression';

export interface EditorFilters {
    brightness: number;
    contrast: number;
    saturation: number;
    grayscale: number;
    sepia: number;
    blur: number;
    hueRotate: number;
}

export interface CropArea {
    top: number;
    bottom: number;
    left: number;
    right: number;
}

export const createImage = (url: string): Promise<HTMLImageElement> =>
    new Promise((resolve, reject) => {
        const image = new Image();
        image.addEventListener('load', () => resolve(image));
        image.addEventListener('error', (error) => reject(error));
        image.setAttribute('crossOrigin', 'anonymous');
        image.src = url;
    });

export const getProcessedImg = async (
    imageSrc: string,
    crop: CropArea,
    rotation: number = 0,
    flip: { horizontal: boolean; vertical: boolean } = { horizontal: false, vertical: false },
    filters: EditorFilters,
    format: string = 'image/jpeg'
): Promise<Blob | null> => {
    const image = await createImage(imageSrc);

    // 1. First Pass: Apply Filters, Rotation, and Flip on a preliminary canvas
    const tempCanvas = document.createElement('canvas');
    const tempCtx = tempCanvas.getContext('2d');
    if (!tempCtx) return null;

    const { width: bBoxW, height: bBoxH } = rotateSize(image.width, image.height, rotation);
    tempCanvas.width = bBoxW;
    tempCanvas.height = bBoxH;

    const rotRad = (rotation * Math.PI) / 180;
    tempCtx.save();
    tempCtx.translate(bBoxW / 2, bBoxH / 2);
    tempCtx.rotate(rotRad);
    tempCtx.scale(flip.horizontal ? -1 : 1, flip.vertical ? -1 : 1);
    tempCtx.translate(-image.width / 2, -image.height / 2);

    // Apply CSS Filters directly to Canvas 2D
    tempCtx.filter = [
        `brightness(${filters.brightness}%)`,
        `contrast(${filters.contrast}%)`,
        `saturate(${filters.saturation}%)`,
        `grayscale(${filters.grayscale}%)`,
        `sepia(${filters.sepia}%)`,
        `blur(${filters.blur}px)`,
        `hue-rotate(${filters.hueRotate}deg)`
    ].join(' ');

    tempCtx.drawImage(image, 0, 0);
    tempCtx.restore();

    // 2. Second Pass: Manual Crop (Top, Bottom, Left, Right)
    // Calculate final dimensions after cropping
    const cropLeft = (crop.left / 100) * bBoxW;
    const cropRight = (crop.right / 100) * bBoxW;
    const cropTop = (crop.top / 100) * bBoxH;
    const cropBottom = (crop.bottom / 100) * bBoxH;

    const finalWidth = bBoxW - cropLeft - cropRight;
    const finalHeight = bBoxH - cropTop - cropBottom;

    const finalCanvas = document.createElement('canvas');
    const finalCtx = finalCanvas.getContext('2d');
    if (!finalCtx) return null;

    finalCanvas.width = Math.max(1, finalWidth);
    finalCanvas.height = Math.max(1, finalHeight);

    finalCtx.drawImage(
        tempCanvas,
        cropLeft,
        cropTop,
        finalWidth,
        finalHeight,
        0,
        0,
        finalWidth,
        finalHeight
    );

    return new Promise((resolve) => {
        finalCanvas.toBlob((blob) => {
            resolve(blob);
        }, format);
    });
};

function rotateSize(width: number, height: number, rotation: number) {
    const rotRad = (rotation * Math.PI) / 180;
    return {
        width: Math.abs(Math.cos(rotRad) * width) + Math.abs(Math.sin(rotRad) * height),
        height: Math.abs(Math.sin(rotRad) * width) + Math.abs(Math.cos(rotRad) * height),
    };
}

/**
 * Web Worker Integration:
 * browser-image-compression handles its heavy processing inside a Web Worker by default.
 */
export const compressAndResizeImage = async (
    file: File | Blob,
    options: {
        maxSizeMB?: number;
        maxWidthOrHeight?: number;
        useWebWorker?: boolean;
        fileType?: string;
    }
) => {
    try {
        const defaultOptions = {
            maxSizeMB: 1,
            maxWidthOrHeight: 1920,
            useWebWorker: true, // This enables the library's internal Web Worker
            ...options,
        };
        return await imageCompression(file as File, defaultOptions);
    } catch (error) {
        console.error('Compression error:', error);
        throw error;
    }
};

export const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};
