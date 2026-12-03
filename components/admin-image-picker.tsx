"use client";

import { useEffect, useRef, useState } from "react";
import type { PictureRow } from "@/lib/queries";
import { useCsrfToken } from "@/components/admin-csrf";
import { MediaFrame } from "@/components/media-frame";

interface AdminImagePickerProps {
  value: string;
  onChange: (url: string) => void;
  label?: string;
  category?: "sermon" | "event" | "gallery" | "hero" | "general";
  helperText?: string;
}

export function AdminImagePicker({
  value,
  onChange,
  label = "Cover Picture / Banner",
  category = "general",
  helperText = "Upload a photo directly or select one from the church media library.",
}: AdminImagePickerProps) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [libraryPictures, setLibraryPictures] = useState<PictureRow[]>([]);
  const [loadingLibrary, setLoadingLibrary] = useState(false);
  const [manualMode, setManualMode] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const csrfToken = useCsrfToken();

  // Load pictures when library modal is opened. `loadingLibrary` is set by
  // openLibrary() (the click handler), not synchronously in the effect body —
  // setting state directly in an effect triggers a cascading render.
  useEffect(() => {
    if (!modalOpen) return;
    fetch("/admin/api/pictures")
      .then((r) => r.json())
      .then((data: { pictures: PictureRow[] }) => {
        setLibraryPictures(data.pictures || []);
        setLoadingLibrary(false);
      })
      .catch(() => {
        setLoadingLibrary(false);
      });
  }, [modalOpen]);

  function openLibrary() {
    setLoadingLibrary(true);
    setModalOpen(true);
  }

  async function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    await uploadFile(file);
  }

  async function uploadFile(file: File) {
    setUploading(true);
    setError(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("category", category);
      fd.append("title", file.name.replace(/\.[^.]+$/, ""));

      const res = await fetch("/admin/api/upload", {
        method: "POST",
        body: fd,
        headers: { "x-csrf-token": csrfToken },
      });

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || `Upload failed with status ${res.status}`);
      }

      const data = await res.json();
      onChange(data.url);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  }

  function handleDrop(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault();
    e.stopPropagation();
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith("image/")) {
      uploadFile(file);
    }
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="block text-sm font-medium text-white">{label}</label>
        <button
          type="button"
          onClick={() => setManualMode((v) => !v)}
          className="inline-flex min-h-[24px] items-center text-xs text-white/70 hover:text-brand-red underline"
        >
          {manualMode ? "Use file uploader" : "Paste custom URL"}
        </button>
      </div>

      {manualMode ? (
        <div className="space-y-1">
          <input
            type="url"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="https://example.com/photo.jpg or /uploads/..."
            className="block w-full rounded-md bg-white/[0.06] px-3 py-2 text-sm text-white ring-1 ring-white/10 focus:ring-brand-red/60"
          />
          <p className="text-xs text-white/70">Enter a direct image URL or relative path.</p>
        </div>
      ) : (
        <div>
          {value ? (
            /* Selected Image Preview Card */
            <div className="relative flex items-center gap-4 rounded-xl border border-white/[0.10] bg-white/[0.03] p-3 shadow-sm">
              <div className="relative h-20 w-28 shrink-0 overflow-hidden rounded-lg bg-white/[0.05] ring-1 ring-white/[0.06]">
                <MediaFrame
                  src={value}
                  alt="Selected preview"
                  className="h-full w-full"
                  imgClassName="h-full w-full object-cover"
                  fallback="placeholder"
                  placeholderLabel="Not found"
                />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium text-white truncate">{value}</p>
                <div className="mt-2 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={uploading}
                    className="rounded bg-white/[0.05] px-2.5 py-1 text-xs font-medium text-white hover:bg-white/10 transition-colors"
                  >
                    Change photo
                  </button>
                  <button
                    type="button"
                    onClick={openLibrary}
                    className="rounded bg-white/[0.05] px-2.5 py-1 text-xs font-medium text-white hover:bg-white/10 transition-colors"
                  >
                    Choose from library
                  </button>
                  <button
                    type="button"
                    onClick={() => onChange("")}
                    className="rounded px-2.5 py-1 text-xs font-medium text-brand-red hover:bg-brand-red/10 transition-colors"
                  >
                    Remove
                  </button>
                </div>
              </div>
            </div>
          ) : (
            /* Empty Upload Dropzone */
            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={handleDrop}
              className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-white/15 bg-white/[0.02] p-6 text-center hover:border-brand-red/40 hover:bg-brand-red/[0.02] transition-colors"
            >
              <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-white/[0.05] text-white/70">
                <svg
                  className="h-5 w-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.75}
                    d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                  />
                </svg>
              </div>

              <p className="text-xs font-medium text-white">
                {uploading ? (
                  <span className="text-brand-red font-semibold animate-pulse">
                    Uploading picture…
                  </span>
                ) : (
                  <span>
                    Drag &amp; drop an image here, or{" "}
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex min-h-[24px] items-center text-brand-red font-semibold hover:underline"
                    >
                      browse files
                    </button>
                  </span>
                )}
              </p>

              <div className="mt-3 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploading}
                  className="rounded-lg bg-accent px-3 py-1.5 text-xs font-medium text-white shadow-sm hover:bg-brand-red/90 transition-colors"
                >
                  Upload Picture
                </button>
                <button
                  type="button"
                  onClick={openLibrary}
                  disabled={uploading}
                  className="rounded-lg border border-white/[0.10] px-3 py-1.5 text-xs font-medium text-white hover:bg-white/[0.05] transition-colors"
                >
                  Browse Gallery
                </button>
              </div>

              <p className="mt-2 text-[11px] text-white/70">
                JPEG, PNG, WebP or GIF up to 12MB.
              </p>
            </div>
          )}

          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            aria-label="Upload a picture file"
            onChange={handleFileSelect}
            className="hidden"
          />

          {error && (
            <p className="mt-1.5 text-xs text-brand-red font-medium">{error}</p>
          )}
          {helperText && !error && (
            <p className="mt-1 text-xs text-white/70">{helperText}</p>
          )}
        </div>
      )}

      {/* Library Selection Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="flex max-h-[85vh] w-full max-w-3xl flex-col rounded-2xl bg-white/[0.03] shadow-2xl ring-1 ring-white/[0.06]">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-white/[0.08] px-6 py-4">
              <div>
                <h3 className="text-base font-semibold text-white">
                  Select Picture from Library
                </h3>
                <p className="text-xs text-white/70">
                  Choose from existing church photos and uploaded media.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1.5 text-white/70 hover:bg-white/[0.05] hover:text-white transition-colors"
                aria-label="Close modal"
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden>
                  <path strokeLinecap="round" d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>
            </div>

            {/* Modal Body */}
            <div className="flex-1 overflow-y-auto p-6">
              {loadingLibrary ? (
                <div className="py-12 text-center text-xs text-white/70">
                  Loading pictures…
                </div>
              ) : libraryPictures.length === 0 ? (
                <div className="py-12 text-center">
                  <p className="text-xs text-white/70">
                    No pictures in library yet.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setModalOpen(false);
                      fileInputRef.current?.click();
                    }}
                    className="mt-2 text-xs font-semibold text-brand-red hover:underline"
                  >
                    Upload a picture now
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                  {libraryPictures.map((pic) => (
                    <button
                      key={pic.id}
                      type="button"
                      onClick={() => {
                        onChange(pic.url);
                        setModalOpen(false);
                      }}
                      className="group relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-white/[0.08] bg-white/[0.05] text-left focus:outline-none focus:ring-2 focus:ring-brand-red"
                    >
                      <MediaFrame
                        src={pic.url}
                        alt={pic.title || pic.filename}
                        className="h-full w-full"
                        imgClassName="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
                        fallback="placeholder"
                        placeholderLabel="File missing"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-2">
                        <span className="text-[11px] text-white truncate font-medium">
                          {pic.title || pic.filename}
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="flex items-center justify-between border-t border-white/[0.08] px-6 py-3.5 bg-white/[0.02]">
              <span className="text-xs text-white/70">
                {libraryPictures.length} pictures in library
              </span>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg border border-white/[0.10] px-3 py-1.5 text-xs font-medium text-white hover:bg-white/[0.05] transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
