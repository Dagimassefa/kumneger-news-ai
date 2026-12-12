"use client";

import { useRef, useState } from "react";
import { useBlockSubmitWhileUploading } from "./use-block-submit-while-uploading";

const MAX_IMAGES = 20;
const MAX_BYTES = 4 * 1024 * 1024;

export function GalleryUploader({
  name,
  label,
  defaultValue
}: {
  name: string;
  label: string;
  defaultValue?: string[] | null;
}) {
  const [urls, setUrls] = useState<string[]>(defaultValue ?? []);
  const [pendingCount, setPendingCount] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [pastedUrl, setPastedUrl] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  useBlockSubmitWhileUploading(rootRef, pendingCount > 0, () =>
    setError("Images are still uploading. Save again once they finish.")
  );

  async function uploadOne(file: File): Promise<string | null> {
    if (!file.type.startsWith("image/")) {
      setError(`${file.name}: only image files are supported.`);
      return null;
    }
    if (file.size > MAX_BYTES) {
      setError(`${file.name}: images must be 4 MB or smaller.`);
      return null;
    }

    const formData = new FormData();
    formData.set("file", file);

    try {
      const response = await fetch("/api/uploads", { method: "POST", body: formData });
      const result = (await response.json().catch(() => null)) as
        | { url?: string; message?: string }
        | null;

      if (!response.ok || !result?.url) {
        setError(`${file.name}: ${result?.message ?? "upload failed."}`);
        return null;
      }
      return result.url;
    } catch {
      setError(`${file.name}: upload failed. Check your connection and try again.`);
      return null;
    }
  }

  async function uploadFiles(fileList: FileList | null) {
    if (!fileList || fileList.length === 0) {
      return;
    }

    setError(null);
    const room = MAX_IMAGES - urls.length - pendingCount;
    const files = Array.from(fileList).slice(0, Math.max(room, 0));
    if (files.length < fileList.length) {
      setError(`A story can have at most ${MAX_IMAGES} gallery images.`);
    }
    if (files.length === 0) {
      return;
    }

    setPendingCount((count) => count + files.length);
    // Upload one at a time so the gallery keeps the order the files were picked in.
    for (const file of files) {
      const url = await uploadOne(file);
      setPendingCount((count) => count - 1);
      if (url) {
        setUrls((current) => [...current, url]);
      }
    }
  }

  function addPastedUrl() {
    const value = pastedUrl.trim();
    if (!value) {
      return;
    }
    if (urls.length >= MAX_IMAGES) {
      setError(`A story can have at most ${MAX_IMAGES} gallery images.`);
      return;
    }
    setUrls((current) => [...current, value]);
    setPastedUrl("");
    setError(null);
  }

  function move(index: number, direction: -1 | 1) {
    setUrls((current) => {
      const target = index + direction;
      if (target < 0 || target >= current.length) {
        return current;
      }
      const next = [...current];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  }

  return (
    <div ref={rootRef}>
      <label className="text-sm font-medium text-[var(--color-paper)]">{label}</label>
      <p className="mt-1 text-xs text-[var(--color-mist)]">
        Optional. Shown inside the story below the body, after the reader opens it.
      </p>

      {urls.length > 0 ? (
        <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {urls.map((url, index) => (
            <li
              key={`${url}-${index}`}
              className="overflow-hidden rounded-[1rem] border border-white/10 bg-black/20"
            >
              <img src={url} alt={`Gallery image ${index + 1}`} className="h-28 w-full object-cover" />
              <div className="flex items-center justify-between gap-1 px-2 py-2 text-xs text-[var(--color-mist)]">
                <div className="flex gap-1">
                  <button
                    type="button"
                    onClick={() => move(index, -1)}
                    disabled={index === 0}
                    aria-label="Move earlier"
                    className="rounded-full border border-white/12 px-2 py-1 transition hover:text-[var(--color-paper)] disabled:opacity-30"
                  >
                    ←
                  </button>
                  <button
                    type="button"
                    onClick={() => move(index, 1)}
                    disabled={index === urls.length - 1}
                    aria-label="Move later"
                    className="rounded-full border border-white/12 px-2 py-1 transition hover:text-[var(--color-paper)] disabled:opacity-30"
                  >
                    →
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => setUrls((current) => current.filter((_, i) => i !== index))}
                  className="rounded-full border border-white/12 px-2 py-1 transition hover:text-[var(--color-paper)]"
                >
                  Remove
                </button>
              </div>
              <input type="hidden" name={name} value={url} readOnly />
            </li>
          ))}
        </ul>
      ) : null}

      <div
        onDragOver={(event) => {
          event.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setIsDragging(false);
          void uploadFiles(event.dataTransfer.files);
        }}
        onClick={() => inputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            inputRef.current?.click();
          }
        }}
        className={`mt-3 flex cursor-pointer flex-col items-center justify-center gap-2 rounded-[1.25rem] border-2 border-dashed px-6 py-6 text-center transition ${
          isDragging
            ? "border-[var(--color-gold)] bg-[rgba(228,182,77,0.08)]"
            : "border-white/15 bg-black/20 hover:border-white/30"
        }`}
      >
        <p className="text-sm text-[var(--color-paper)]">
          Drag and drop images, or click to pick several at once
        </p>
        <p className="text-xs text-[var(--color-mist)]">
          PNG, JPEG, WebP, or GIF up to 4 MB each · {urls.length}/{MAX_IMAGES}
        </p>
        {pendingCount > 0 ? (
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-[var(--color-gold-soft)]">
            Uploading {pendingCount}...
          </p>
        ) : null}
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(event) => {
            void uploadFiles(event.target.files);
            event.target.value = "";
          }}
        />
      </div>

      {error ? <p className="mt-2 text-xs text-[var(--color-rust-soft)]">{error}</p> : null}

      <div className="mt-3 flex items-center gap-3">
        <input
          type="url"
          value={pastedUrl}
          onChange={(event) => setPastedUrl(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              addPastedUrl();
            }
          }}
          placeholder="Or paste an image URL"
          className="w-full rounded-[1rem] border border-white/10 bg-black/20 px-4 py-3 text-sm text-[var(--color-paper)] outline-none transition focus:border-[var(--color-gold)]/40"
        />
        <button
          type="button"
          onClick={addPastedUrl}
          className="shrink-0 rounded-full border border-white/12 px-4 py-3 text-xs text-[var(--color-mist)] transition hover:border-white/25 hover:text-[var(--color-paper)]"
        >
          Add
        </button>
      </div>
    </div>
  );
}
