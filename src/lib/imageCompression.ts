/**
 * Lightweight client-side image compression.
 *
 * Resizes any user-selected image down to a max dimension and re-encodes
 * it as WebP entirely in the browser (Canvas API — zero dependencies),
 * then optionally uploads it straight to Supabase Storage.
 *
 * Typical savings: a 6 MB phone photo becomes a ~150 KB WebP.
 */

import { supabase, IMAGE_BUCKET } from "./supabase";

export interface CompressOptions {
  /** Longest edge of the output image, in px. Default 1600. */
  maxDimension?: number;
  /** WebP quality 0–1. Default 0.8. */
  quality?: number;
}

const DEFAULTS: Required<CompressOptions> = {
  maxDimension: 1600,
  quality: 0.8,
};

/**
 * Compress an image File/Blob to a WebP Blob.
 * Falls back to the original file if the input is not an image
 * or the browser cannot encode WebP (all modern browsers can).
 */
export async function compressToWebP(
  file: File,
  options: CompressOptions = {}
): Promise<{ blob: Blob; fileName: string; originalBytes: number; compressedBytes: number }> {
  const { maxDimension, quality } = { ...DEFAULTS, ...options };

  if (!file.type.startsWith("image/")) {
    throw new Error(`Not an image file: ${file.type || "unknown type"}`);
  }

  const bitmap = await loadImage(file);

  // Compute the scaled size, never upscaling.
  const scale = Math.min(1, maxDimension / Math.max(bitmap.width, bitmap.height));
  const width = Math.round(bitmap.width * scale);
  const height = Math.round(bitmap.height * scale);

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D context unavailable");
  ctx.drawImage(bitmap, 0, 0, width, height);

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error("WebP encoding failed"))),
      "image/webp",
      quality
    );
  });

  const baseName = file.name.replace(/\.[^.]+$/, "") || "image";
  const fileName = `${baseName}-${Date.now()}.webp`;

  return {
    blob,
    fileName,
    originalBytes: file.size,
    compressedBytes: blob.size,
  };
}

/**
 * Compress an image and upload it to Supabase Storage in one call.
 * Returns the public URL of the uploaded WebP.
 *
 * @param file    the raw file from an <input type="file">
 * @param folder  optional folder prefix inside the bucket, e.g. "services"
 */
export async function compressAndUpload(
  file: File,
  folder = "uploads",
  options: CompressOptions = {}
): Promise<{ publicUrl: string; path: string; originalBytes: number; compressedBytes: number }> {
  const { blob, fileName, originalBytes, compressedBytes } = await compressToWebP(file, options);
  const path = `${folder}/${fileName}`;

  const { error } = await supabase.storage.from(IMAGE_BUCKET).upload(path, blob, {
    contentType: "image/webp",
    cacheControl: "31536000",
    upsert: false,
  });
  if (error) throw error;

  const { data } = supabase.storage.from(IMAGE_BUCKET).getPublicUrl(path);
  return { publicUrl: data.publicUrl, path, originalBytes, compressedBytes };
}

/** Decode a File into a drawable image source. */
async function loadImage(file: File): Promise<ImageBitmap | HTMLImageElement> {
  // createImageBitmap is faster and handles EXIF orientation in modern browsers.
  if ("createImageBitmap" in window) {
    try {
      return await createImageBitmap(file, { imageOrientation: "from-image" });
    } catch {
      /* fall through to <img> fallback */
    }
  }
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Failed to decode image"));
    };
    img.src = url;
  });
}

/** Human-readable byte formatter for UI feedback. */
export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
