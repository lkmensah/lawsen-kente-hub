/**
 * Utility for client-side image optimization.
 * Resizes and compresses images to reduce storage and egress costs.
 */

/**
 * Compresses an image from a Data URL.
 * @param dataUrl The original image data URL.
 * @param maxWidth Maximum width of the output image.
 * @param maxHeight Maximum height of the output image.
 * @param quality JPEG quality (0 to 1).
 * @returns A promise that resolves to the optimized JPEG data URL.
 */
export async function compressImage(
  dataUrl: string,
  maxWidth = 1600,
  maxHeight = 1600,
  quality = 0.8
): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.src = dataUrl;
    img.onload = () => {
      const canvas = document.createElement('canvas');
      let width = img.width;
      let height = img.height;

      // Calculate new dimensions maintaining aspect ratio
      if (width > height) {
        if (width > maxWidth) {
          height *= maxWidth / width;
          width = maxWidth;
        }
      } else {
        if (height > maxHeight) {
          width *= maxHeight / height;
          height = maxHeight;
        }
      }

      canvas.width = width;
      canvas.height = height;

      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('Failed to get canvas context'));
        return;
      }

      // Draw and compress
      ctx.drawImage(img, 0, 0, width, height);
      resolve(canvas.toDataURL('image/jpeg', quality));
    };
    img.onerror = (err) => reject(err);
  });
}
