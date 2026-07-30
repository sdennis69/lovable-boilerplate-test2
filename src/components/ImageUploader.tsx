import { useRef, useState } from "react";
import { compressAndUpload, formatBytes } from "../lib/imageCompression";

interface ImageUploaderProps {
  /** Folder prefix inside the public-images bucket, e.g. "services" */
  folder?: string;
  /** Called with the public URL after a successful upload */
  onUploaded?: (publicUrl: string) => void;
}

/**
 * Drop-in upload widget: pick an image → compressed to WebP client-side
 * → uploaded to Supabase Storage → public URL returned.
 */
export default function ImageUploader({ folder = "uploads", onUploaded }: ImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    publicUrl: string;
    originalBytes: number;
    compressedBytes: number;
  } | null>(null);

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    setBusy(true);
    setError(null);
    setResult(null);
    try {
      const uploaded = await compressAndUpload(file, folder);
      setResult(uploaded);
      onUploaded?.(uploaded.publicUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div className="card space-y-4">
      <div>
        <h3 className="text-base font-semibold">Upload image</h3>
        <p className="text-sm text-muted-foreground">
          Images are resized and converted to WebP in your browser before upload.
        </p>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        disabled={busy}
        onChange={(e) => handleFile(e.target.files?.[0])}
        className="block w-full text-sm file:mr-4 file:rounded file:border-0 file:bg-brand file:px-4 file:py-2 file:text-sm file:font-medium file:text-brand-foreground hover:file:bg-brand/90"
      />

      {busy && <p className="text-sm text-muted-foreground">Compressing &amp; uploading…</p>}
      {error && <p className="text-sm text-destructive">{error}</p>}

      {result && (
        <div className="space-y-2 rounded border border-border bg-background p-3 text-sm">
          <p className="text-success">
            Uploaded — {formatBytes(result.originalBytes)} →{" "}
            <strong>{formatBytes(result.compressedBytes)}</strong> (
            {Math.round((1 - result.compressedBytes / result.originalBytes) * 100)}% smaller)
          </p>
          <img
            src={result.publicUrl}
            alt="Uploaded preview"
            className="max-h-48 rounded border border-border"
          />
          <code className="block break-all text-xs text-muted-foreground">{result.publicUrl}</code>
        </div>
      )}
    </div>
  );
}
