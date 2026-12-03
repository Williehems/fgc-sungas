"use client";

import { useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AdminDeleteConfirm } from "@/components/admin-delete-confirm";
import { EmptyState } from "@/components/empty-state";
import { MediaFrame } from "@/components/media-frame";
import type { PictureCategory, PictureRow } from "@/lib/queries";

interface AdminPicturesGalleryProps {
  initialPictures: PictureRow[];
  csrfToken: string;
}

const CATEGORIES: Array<{ id: "all" | PictureCategory; label: string; badge: string }> = [
  { id: "all", label: "All Pictures", badge: "bg-white/10 text-white" },
  { id: "gallery", label: "Church Gallery", badge: "bg-brand-magentaDark/25 text-white" },
  { id: "event", label: "Events & Flyers", badge: "bg-brand-goldDark/25 text-white" },
  { id: "sermon", label: "Sermon Covers", badge: "bg-brand-red/25 text-white" },
  { id: "hero", label: "Hero & Banners", badge: "bg-brand-blue/25 text-white" },
  { id: "general", label: "General", badge: "bg-white/10 text-white" },
];

function formatBytes(bytes: number): string {
  if (bytes <= 0) return "0 B";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      timeZone: "Africa/Lagos",
    });
  } catch {
    return iso;
  }
}

export function AdminPicturesGallery({
  initialPictures,
  csrfToken,
}: AdminPicturesGalleryProps) {
  const [pictures, setPictures] = useState<PictureRow[]>(initialPictures);
  const [selectedCategory, setSelectedCategory] = useState<"all" | PictureCategory>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [uploadCategory, setUploadCategory] = useState<PictureCategory>("gallery");
  const [uploadTitle, setUploadTitle] = useState("");
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [activePreview, setActivePreview] = useState<PictureRow | null>(null);

  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  function showToast(msg: string) {
    setToastMessage(msg);
    window.setTimeout(() => setToastMessage(null), 3000);
  }

  async function handleUpload(file: File) {
    setUploading(true);
    setUploadError(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("category", uploadCategory);
      if (uploadTitle.trim()) {
        fd.append("title", uploadTitle.trim());
      }

      const res = await fetch("/admin/api/upload", {
        method: "POST",
        body: fd,
        headers: { "x-csrf-token": csrfToken },
      });

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || `Upload failed (${res.status})`);
      }

      const data = await res.json();
      const newPic: PictureRow = {
        id: data.id || `pic-${Date.now()}`,
        filename: data.filename,
        url: data.url,
        title: data.title || file.name,
        alt: "",
        category: uploadCategory,
        size_bytes: data.sizeBytes || file.size,
        mime_type: file.type,
        width: 0,
        height: 0,
        created_at: new Date().toISOString(),
      };

      setPictures((prev) => [newPic, ...prev]);
      setUploadTitle("");
      showToast("Photo uploaded successfully!");
      router.refresh();
    } catch (err: unknown) {
      setUploadError(err instanceof Error ? err.message : String(err));
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  }

  const filteredPictures = useMemo(() => {
    let list = pictures;
    if (selectedCategory !== "all") {
      list = list.filter((p) => p.category === selectedCategory);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.filename.toLowerCase().includes(q) ||
          p.url.toLowerCase().includes(q),
      );
    }
    return list;
  }, [pictures, selectedCategory, searchQuery]);

  async function copyUrl(url: string) {
    const fullUrl = url.startsWith("http")
      ? url
      : `${window.location.origin}${url}`;
    try {
      await navigator.clipboard.writeText(fullUrl);
      showToast("Picture URL copied to clipboard!");
    } catch {
      showToast(`Copied: ${fullUrl}`);
    }
  }

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-xl bg-neutral-800 px-4 py-3 text-sm font-medium text-white shadow-xl ring-1 ring-white/10 animate-in fade-in slide-in-from-bottom-2"
        >
          <svg className="h-4 w-4 text-brand-red" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} aria-hidden>
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Upload Zone Card */}
      <div className="rounded-2xl bg-white/[0.03] p-5 sm:p-6 ring-1 ring-white/[0.06] shadow-sm">
        <h2 className="text-base font-semibold text-white mb-1 flex items-center gap-2">
          <svg className="h-4 w-4 text-brand-red" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} aria-hidden>
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 8a2 2 0 012-2h2l1.5-2h7L17 6h2a2 2 0 012 2v10a2 2 0 01-2 2H5a2 2 0 01-2-2V8z" />
            <circle cx="12" cy="13" r="3.5" />
          </svg>
          <span>Add New Pictures</span>
        </h2>
        <p className="text-xs text-white/70 mb-4">
          Upload high-resolution church service photos, event banners, choir pictures, or sermon illustrations.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">
          <div>
            <label htmlFor="picture-upload-category" className="block text-xs font-medium text-white/70 mb-1">
              Category
            </label>
            <select
              id="picture-upload-category"
              value={uploadCategory}
              onChange={(e) => setUploadCategory(e.target.value as PictureCategory)}
              className="w-full rounded-lg bg-white/[0.06] px-3 py-2 text-xs text-white ring-1 ring-white/10 focus:outline-none focus:ring-2 focus:ring-brand-magenta"
            >
              <option value="gallery">Church Life Gallery</option>
              <option value="event">Event Flyer / Banner</option>
              <option value="sermon">Sermon Cover / Speaker</option>
              <option value="hero">Hero / Website Banner</option>
              <option value="general">General Asset</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <label htmlFor="picture-upload-title" className="block text-xs font-medium text-white/70 mb-1">
              Photo Title / Caption (optional)
            </label>
            <input
              id="picture-upload-title"
              type="text"
              value={uploadTitle}
              onChange={(e) => setUploadTitle(e.target.value)}
              placeholder="e.g. Sunday Worship Service - Choir Ministration"
              className="w-full rounded-lg bg-white/[0.06] px-3 py-2 text-xs text-white ring-1 ring-white/10 focus:outline-none focus:ring-2 focus:ring-brand-magenta placeholder:text-white/55"
            />
          </div>
        </div>

        {/* Dropzone */}
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            const file = e.dataTransfer.files?.[0];
            if (file) handleUpload(file);
          }}
          className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-white/15 bg-white/[0.02] p-8 text-center hover:border-brand-magenta/50 hover:bg-brand-magenta/[0.02] transition-colors"
        >
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-magentaDark/25 text-white">
            <svg
              className="h-6 w-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.75}
                d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
            </svg>
          </div>

          <p className="text-sm font-medium text-white mb-1">
            {uploading ? (
              <span className="text-brand-red font-semibold animate-pulse">
                Uploading photo… please wait
              </span>
            ) : (
              <span>Drag &amp; drop your image here, or choose a file</span>
            )}
          </p>
          <p className="text-xs text-white/70 mb-4">
            Supports JPEG, PNG, WebP, GIF, SVG up to 12MB.
          </p>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            className="rounded-xl bg-brand-magentaDark px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-brand-magenta/90 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-magenta disabled:opacity-60"
          >
            Select Photo from Computer
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            aria-label="Upload photos"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleUpload(file);
            }}
            className="hidden"
          />

          {uploadError && (
            <p className="mt-3 text-xs text-brand-red font-medium">{uploadError}</p>
          )}
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between bg-white/[0.03] p-3.5 rounded-xl ring-1 ring-white/[0.06] shadow-sm">
        <div className="relative flex-1">
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search pictures by title or filename…"
            aria-label="Search pictures"
            className="w-full rounded-lg bg-white/[0.04] pl-9 pr-3 py-1.5 text-xs text-white placeholder:text-white/70 ring-1 ring-white/[0.08] focus:bg-white/[0.03] focus:outline-none focus:ring-2 focus:ring-brand-magenta/50 transition-colors"
          />
          <svg
            className="pointer-events-none absolute left-3 top-2 h-3.5 w-3.5 text-white/70"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap items-center gap-1.5">
          {CATEGORIES.map((c) => {
            const active = selectedCategory === c.id;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => setSelectedCategory(c.id)}
                className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                  active
                    ? "bg-brand-magentaDark text-white shadow-sm"
                    : "bg-white/[0.05] text-white/70 hover:bg-white/10 hover:text-white"
                }`}
              >
                {c.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Pictures Grid Count */}
      <div className="flex items-center justify-between text-xs text-white/70 px-1">
        <span>
          Showing {filteredPictures.length} of {pictures.length} photos
        </span>
        {(searchQuery || selectedCategory !== "all") && (
          <button
            type="button"
            onClick={() => {
              setSearchQuery("");
              setSelectedCategory("all");
            }}
            className="inline-flex min-h-[24px] items-center text-brand-red hover:underline font-medium"
          >
            Reset filters
          </button>
        )}
      </div>

      {/* Picture Cards Grid */}
      {filteredPictures.length === 0 ? (
        <EmptyState>
          No pictures found. Use the uploader above to add photos to the church gallery.
        </EmptyState>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {filteredPictures.map((pic) => (
            <div
              key={pic.id}
              className="group relative flex flex-col overflow-hidden rounded-2xl bg-white/[0.03] ring-1 ring-white/[0.06] shadow-sm transition-all hover:shadow-md hover:-translate-y-0.5"
            >
              {/* Thumbnail Container */}
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-white/[0.05]">
                <MediaFrame
                  src={pic.url}
                  alt={pic.alt || pic.title || pic.filename}
                  className="h-full w-full"
                  imgClassName="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  fallback="placeholder"
                  placeholderLabel="Picture file is missing"
                />

                {/* Top Badge */}
                <span className="absolute top-2 left-2 rounded-full bg-black/70 backdrop-blur px-2 py-0.5 text-[11px] font-semibold text-white ring-1 ring-white/20 shadow-sm capitalize">
                  {pic.category}
                </span>

                {/* Hover Action Overlay */}
                <div className="absolute inset-0 bg-black/70 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 p-2 backdrop-blur-[2px]">
                  <button
                    type="button"
                    onClick={() => setActivePreview(pic)}
                    className="flex h-9 w-9 items-center justify-center rounded-lg bg-black/60 text-white ring-1 ring-white/20 transition-colors hover:bg-black/80"
                    title="View full size"
                    aria-label="View full size"
                  >
                    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden>
                      <circle cx="11" cy="11" r="7" />
                      <path strokeLinecap="round" d="M20 20l-3.5-3.5" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    onClick={() => copyUrl(pic.url)}
                    className="flex h-9 w-9 items-center justify-center rounded-lg bg-black/60 text-white ring-1 ring-white/20 transition-colors hover:bg-black/80"
                    title="Copy Image URL"
                    aria-label="Copy image URL"
                  >
                    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden>
                      <rect x="9" y="9" width="11" height="11" rx="2" />
                      <path strokeLinecap="round" d="M5 15V5a2 2 0 012-2h8" />
                    </svg>
                  </button>
                  <a
                    href={pic.url}
                    download={pic.filename}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex h-9 w-9 items-center justify-center rounded-lg bg-black/60 text-white ring-1 ring-white/20 transition-colors hover:bg-black/80"
                    title="Download picture"
                    aria-label="Download picture"
                  >
                    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v10m0 0l4-4m-4 4l-4-4M5 18h14" />
                    </svg>
                  </a>
                </div>
              </div>

              {/* Picture Info */}
              <div className="p-3.5 flex flex-col justify-between flex-1">
                <div>
                  <h3
                    className="text-xs font-semibold text-white line-clamp-1"
                    title={pic.title || pic.filename}
                  >
                    {pic.title || pic.filename}
                  </h3>
                  <p className="mt-1 text-[11px] font-accent text-white/70">
                    {formatDate(pic.created_at)} · {formatBytes(pic.size_bytes)}
                  </p>
                </div>

                <div className="mt-3 pt-2.5 border-t border-white/[0.06] flex items-center justify-between text-xs">
                  <button
                    type="button"
                    onClick={() => copyUrl(pic.url)}
                    className="inline-flex min-h-[24px] items-center text-[11px] font-medium text-brand-red hover:underline"
                  >
                    Copy Link
                  </button>

                  <AdminDeleteConfirm
                    action={`/admin/api/pictures/${pic.id}/delete`}
                    label="picture"
                    csrfToken={csrfToken}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Lightbox / Preview Modal */}
      {activePreview && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="relative flex max-h-[90vh] max-w-4xl w-full flex-col overflow-hidden rounded-2xl bg-white/[0.03] shadow-2xl ring-1 ring-white/[0.06]">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-white/[0.08] px-5 py-3.5">
              <div className="min-w-0 pr-4">
                <h3 className="text-sm font-semibold text-white truncate">
                  {activePreview.title || activePreview.filename}
                </h3>
                <p className="text-[11px] text-white/70 truncate">{activePreview.url}</p>
              </div>
              <button
                type="button"
                onClick={() => setActivePreview(null)}
                className="flex h-9 w-9 items-center justify-center rounded-lg text-white/70 hover:bg-white/[0.05] hover:text-white transition-colors"
                aria-label="Close preview"
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden>
                  <path strokeLinecap="round" d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>
            </div>

            {/* Modal Image Display */}
            <div className="flex flex-1 items-center justify-center overflow-hidden bg-white/[0.05] p-4">
              <MediaFrame
                key={activePreview.id}
                src={activePreview.url}
                alt={activePreview.alt || activePreview.title}
                className="flex w-full items-center justify-center"
                imgClassName="max-h-[60vh] max-w-full rounded-lg object-contain shadow-md"
                fallback="placeholder"
                placeholderLabel="Picture file is missing"
              />
            </div>

            {/* Modal Footer Controls */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] bg-white/[0.06] px-5 py-3 text-xs">
              <span className="text-white/70">
                {formatBytes(activePreview.size_bytes)} · {activePreview.mime_type}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => copyUrl(activePreview.url)}
                  className="rounded-lg bg-brand-blue px-3 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-brand-blue/90 transition-colors"
                >
                  Copy Picture Link
                </button>
                <a
                  href={activePreview.url}
                  download={activePreview.filename}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-lg border border-white/[0.10] px-3 py-1.5 text-xs font-medium text-white hover:bg-white/[0.05] transition-colors"
                >
                  Download
                </a>
                <button
                  type="button"
                  onClick={() => setActivePreview(null)}
                  className="rounded-lg border border-white/[0.10] px-3 py-1.5 text-xs font-medium text-white/70 hover:bg-white/[0.05] transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
