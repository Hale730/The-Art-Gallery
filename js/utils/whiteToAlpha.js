const processedImageCache = new Map();

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Failed to load image: ${src}`));
    img.src = src;
  });
}

function removeWhitePixels(imageData, threshold) {
  const { data, width, height } = imageData;
  const alphaMap = new Uint8Array(width * height);

  for (let i = 0, pixelIndex = 0; i < data.length; i += 4, pixelIndex += 1) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const a = data[i + 3];
    const shouldClear = a > 0 && r >= threshold && g >= threshold && b >= threshold;
    const nextAlpha = shouldClear ? 0 : a;
    data[i + 3] = nextAlpha;
    alphaMap[pixelIndex] = nextAlpha;
  }

  return alphaMap;
}

export async function getWhiteToAlphaImage(src, threshold = 245) {
  if (processedImageCache.has(src)) {
    return processedImageCache.get(src);
  }

  const pending = (async () => {
    const image = await loadImage(src);
    const canvas = document.createElement("canvas");
    canvas.width = image.naturalWidth || image.width;
    canvas.height = image.naturalHeight || image.height;

    const context = canvas.getContext("2d", { willReadFrequently: true });
    context.drawImage(image, 0, 0, canvas.width, canvas.height);

    const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
    const alphaMap = removeWhitePixels(imageData, threshold);
    context.putImageData(imageData, 0, 0);

    return {
      src: canvas.toDataURL("image/png"),
      width: canvas.width,
      height: canvas.height,
      alphaMap,
    };
  })();

  processedImageCache.set(src, pending);
  pending.catch(() => {
    processedImageCache.delete(src);
  });
  return pending;
}
