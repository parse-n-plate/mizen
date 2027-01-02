export const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const PHOTO_ACCEPT = PHOTO_TYPES.join(",");

const MAX_PHOTO_BYTES = 10 * 1024 * 1024;
// The server and the image model stop at 4 MB, and the model counts the photo as
// base64, which is a third larger than the file.
export const MAX_UPLOAD_BYTES = 3_000_000;
// Longest side in pixels, then JPEG quality. Each step gives a smaller file.
const SHRINK_STEPS = [
  [2400, 0.85],
  [2000, 0.75],
  [1600, 0.65],
] as const;

/** Why this file can't be imported, or null when it can. */
export function photoProblem(file: File): string | null {
  if (!PHOTO_TYPES.includes(file.type)) return "Only JPEG, PNG, and WebP images are supported.";
  if (file.size > MAX_PHOTO_BYTES) return "Image is too large (max 10 MB).";
  return null;
}

/** Phone photos are often over the upload limit, so large ones are resized first. */
export async function preparePhoto(file: File): Promise<File> {
  if (file.size <= MAX_UPLOAD_BYTES) return file;

  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  try {
    for (const [maxSide, quality] of SHRINK_STEPS) {
      const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(bitmap.width * scale);
      canvas.height = Math.round(bitmap.height * scale);
      const context = canvas.getContext("2d");
      if (!context) break;
      // JPEG has no transparency, and a clear background would turn black.
      context.fillStyle = "#fff";
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, "image/jpeg", quality)
      );
      if (blob && blob.size <= MAX_UPLOAD_BYTES) {
        return new File([blob], "recipe-photo.jpg", { type: "image/jpeg" });
      }
    }
  } finally {
    bitmap.close();
  }
  throw new Error("Could not resize the photo");
}
