import imageCompression from 'browser-image-compression';

export interface EditorFilters {
    brightness: number;
    contrast: number;
    saturation: number;
    grayscale: number;
    sepia: number;
    blur: number;
    hueRotate: number;
    // New Innovative Adjustments
    vignette: number;
    noise: number;
    temperature: number;
    pixelate: number;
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

    // Basic CSS Filters
    tempCtx.filter = [
        `brightness(${filters.brightness}%)`,
        `contrast(${filters.contrast}%)`,
        `saturate(${filters.saturation}%)`,
        `grayscale(${filters.grayscale}%)`,
        `sepia(${filters.sepia}%)`,
        `blur(${filters.blur}px)`,
        `hue-rotate(${filters.hueRotate + (filters.temperature * 0.5)}deg)`
    ].join(' ');

    tempCtx.drawImage(image, 0, 0);

    // Apply Pixelate Effect if needed
    if (filters.pixelate > 0) {
        const size = (filters.pixelate / 100) * 0.1; // scale factor
        const w = tempCanvas.width * size;
        const h = tempCanvas.height * size;

        const pCanvas = document.createElement('canvas');
        const pCtx = pCanvas.getContext('2d')!;
        pCanvas.width = Math.max(1, w);
        pCanvas.height = Math.max(1, h);

        pCtx.drawImage(tempCanvas, 0, 0, w, h);

        tempCtx.imageSmoothingEnabled = false;
        tempCtx.drawImage(pCanvas, 0, 0, w, h, 0, 0, tempCanvas.width, tempCanvas.height);
    }

    // Apply Vignette
    if (filters.vignette > 0) {
        const gradient = tempCtx.createRadialGradient(
            tempCanvas.width / 2, tempCanvas.height / 2, 0,
            tempCanvas.width / 2, tempCanvas.height / 2, Math.sqrt(Math.pow(tempCanvas.width / 2, 2) + Math.pow(tempCanvas.height / 2, 2))
        );
        gradient.addColorStop(0, 'rgba(0,0,0,0)');
        gradient.addColorStop(0.5 + (1 - filters.vignette / 100) * 0.5, 'rgba(0,0,0,0)');
        gradient.addColorStop(1, `rgba(0,0,0,${filters.vignette / 100})`);

        tempCtx.fillStyle = gradient;
        tempCtx.fillRect(0, 0, tempCanvas.width, tempCanvas.height);
    }

    // Apply Noise
    if (filters.noise > 0) {
        const imageData = tempCtx.getImageData(0, 0, tempCanvas.width, tempCanvas.height);
        const data = imageData.data;
        const noiseFactor = filters.noise * 2.55;

        // Fast Noise loop
        for (let i = 0; i < data.length; i += 4) {
            const rand = (Math.random() - 0.5) * noiseFactor;
            data[i] = Math.max(0, Math.min(255, data[i] + rand));
            data[i + 1] = Math.max(0, Math.min(255, data[i + 1] + rand));
            data[i + 2] = Math.max(0, Math.min(255, data[i + 2] + rand));
        }
        tempCtx.putImageData(imageData, 0, 0);
    }

    tempCtx.restore();

    // Second Pass: Manual Crop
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
            useWebWorker: true,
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
