// Image Worker - Handles image processing operations

self.onmessage = function(event) {
    const { type, imageData, width, height } = event.data;

    console.log(`[Image Worker] Received task: ${type} for ${width}x${height} image`);

    let processedData;

    switch (type) {
        case 'GRAYSCALE':
            processedData = applyGrayscale(imageData, width, height);
            break;

        case 'BLUR':
            processedData = applyBlur(imageData, width, height);
            break;

        case 'INVERT':
            processedData = applyInvert(imageData, width, height);
            break;

        case 'TERMINATE':
            self.close();
            break;

        default:
            console.error(`[Image Worker] Unknown filter type: ${type}`);
            return;
    }

    // Send processed image back
    self.postMessage({
        type: 'RESULT',
        imageData: processedData,
        width: width,
        height: height
    });

    console.log(`[Image Worker] Completed ${type} filter`);
};

function applyGrayscale(imageData, width, height) {
    const data = new Uint8ClampedArray(imageData);
    const totalPixels = width * height;

    for (let i = 0; i < data.length; i += 4) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];

        // Calculate grayscale value using luminosity method
        const gray = 0.299 * r + 0.587 * g + 0.114 * b;

        data[i] = gray;     // R
        data[i + 1] = gray; // G
        data[i + 2] = gray; // B
        // data[i + 3] stays as is (alpha)

        // Report progress
        const pixelIndex = i / 4;
        if (pixelIndex % 10000 === 0) {
            const progress = Math.floor((pixelIndex / totalPixels) * 100);
            self.postMessage({
                type: 'PROGRESS',
                progress: progress
            });
        }
    }

    return data;
}

function applyBlur(imageData, width, height) {
    const data = new Uint8ClampedArray(imageData);
    const output = new Uint8ClampedArray(imageData.length);
    const totalPixels = width * height;

    // Simple box blur with 3x3 kernel
    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            let r = 0, g = 0, b = 0, count = 0;

            // Average surrounding pixels
            for (let dy = -1; dy <= 1; dy++) {
                for (let dx = -1; dx <= 1; dx++) {
                    const nx = x + dx;
                    const ny = y + dy;

                    if (nx >= 0 && nx < width && ny >= 0 && ny < height) {
                        const idx = (ny * width + nx) * 4;
                        r += data[idx];
                        g += data[idx + 1];
                        b += data[idx + 2];
                        count++;
                    }
                }
            }

            const idx = (y * width + x) * 4;
            output[idx] = r / count;
            output[idx + 1] = g / count;
            output[idx + 2] = b / count;
            output[idx + 3] = data[idx + 3];

            // Report progress
            const pixelIndex = y * width + x;
            if (pixelIndex % 10000 === 0) {
                const progress = Math.floor((pixelIndex / totalPixels) * 100);
                self.postMessage({
                    type: 'PROGRESS',
                    progress: progress
                });
            }
        }
    }

    return output;
}

function applyInvert(imageData, width, height) {
    const data = new Uint8ClampedArray(imageData);
    const totalPixels = width * height;

    for (let i = 0; i < data.length; i += 4) {
        data[i] = 255 - data[i];         // Invert R
        data[i + 1] = 255 - data[i + 1]; // Invert G
        data[i + 2] = 255 - data[i + 2]; // Invert B
        // data[i + 3] stays as is (alpha)

        // Report progress
        const pixelIndex = i / 4;
        if (pixelIndex % 10000 === 0) {
            const progress = Math.floor((pixelIndex / totalPixels) * 100);
            self.postMessage({
                type: 'PROGRESS',
                progress: progress
            });
        }
    }

    return data;
}

console.log('[Image Worker] Initialized and ready');
