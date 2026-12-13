"use client";

import { useId, useRef, useState } from "react";
import { useBlockSubmitWhileUploading } from "./use-block-submit-while-uploading";

type UploadStatus = "idle" | "uploading" | "error";

export function ImageUploader({
  name,
  label,
  defaultValue
}: {
  name: string;
  label: string;
  defaultValue?: string | null;
}) {
  const id = useId();
  const [value, setValue] = useState(defaultValue ?? "");
  const [previewSrc, setPreviewSrc] = useState(defaultValue ?? "");
  const [status, setStatus] = useState<UploadStatus>("idle");
  const [error, setError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  useBlockSubmitWhileUploading(rootRef, status === "uploading", () =>
    setError("The image is still uploading. Save again once it finishes.")
  );

  async function uploadFile(file: File) {
    if (file.size > 4 * 1024 * 1024) {
      setStatus("error");
      setError("Images must be 4 MB or smaller.");
      return;
    }
    if (!file.type.startsWith("image/")) {
      setStatus("error");
      setError("Only image files are supported.");
      return;
    }

    setStatus("uploading");
    setError(null);

    const objectUrl = URL.createObjectURL(file);
    setPreviewSrc(objectUrl);

    const formData = new FormData();
    formData.set("file", file);

    try {
      const response = await fetch("/api/uploads", { method: "POST", body: formData });
      const result = (await response.json().catch(() => null)) as
        | { url?: string; message?: string }
        | null;

      if (!response.ok || !result?.url) {
        setStatus("error");
        setError(result?.message ?? "Upload failed. Try again.");
        return;
      }

      setValue(result.url);
      setPreviewSrc(result.url);
      setStatus("idle");
    } catch {
      setStatus("error");
      setError("Upload failed. Check your connection and try again.");
    } finally {
      URL.revokeObjectURL(objectUrl);
    }
  }

  return (
    <div ref={rootRef}>
      <p id={`${id}-label`} className="text-sm font-medium text-[var(--color-paper)]">{label}</p>

      <div
        onDragOver={(event) => {
          event.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setIsDragging(false);
          const file = event.dataTransfer.files?.[0];
          if (file) {
            void uploadFile(file);
          }
        }}
        onClick={() => inputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            inputRef.current?.click();
          }
        }}
        className={`mt-2 flex cursor-pointer flex-col items-center justify-center gap-3 rounded-[1.25rem] border-2 border-dashed px-6 py-8 text-center transition ${
          isDragging
            ? "border-[var(--color-gold)] bg-[rgba(228,182,77,0.08)]"
            : "border-white/15 bg-black/20 hover:border-white/30"
        }`}
      >
        {previewSrc ? (
          <img
            src={previewSrc}
            alt="Upload preview"
            className="h-36 w-full max-w-xs rounded-[1rem] object-cover"
          />
        ) : (
          <>
            <p className="text-sm text-[var(--color-paper)]">
              Drag and drop an image, or click to browse
            </p>
            <p className="text-xs text-[var(--color-mist)]">PNG, JPEG, WebP, GIF, or AVIF up to 4 MB</p>
          </>
        )}

        {status === "uploading" ? (
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-[var(--color-gold-soft)]">
            Uploading...
          </p>
        ) : null}

        <input
          ref={inputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/gif,image/avif"
          className="hidden"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) {
              void uploadFile(file);
            }
            event.target.value = "";
          }}
        />
      </div>

      {error ? <p role="alert" className="mt-2 text-xs text-[var(--color-rust-soft)]">{error}</p> : null}

      <div className="mt-3 flex items-center gap-3">
        <input
          type="url"
          aria-label={`${label} URL`}
          value={value}
          onChange={(event) => {
            setValue(event.target.value);
            setPreviewSrc(event.target.value);
          }}
          placeholder="Or paste an image URL"
          className="w-full rounded-[1rem] border border-white/10 bg-black/20 px-4 py-3 text-sm text-[var(--color-paper)] outline-none transition focus:border-[var(--color-gold)]/40"
        />
        {value || previewSrc ? (
          <button
            type="button"
            onClick={() => {
              setValue("");
              setPreviewSrc("");
              setStatus("idle");
              setError(null);
            }}
            className="shrink-0 rounded-full border border-white/12 px-4 py-3 text-xs text-[var(--color-mist)] transition hover:border-white/25 hover:text-[var(--color-paper)]"
          >
            Remove
          </button>
        ) : null}
      </div>

      <input type="hidden" name={name} value={value} readOnly />
    </div>
  );
}
