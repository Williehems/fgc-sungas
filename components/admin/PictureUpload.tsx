"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useCsrfToken } from "@/components/admin-csrf";

export function PictureUpload({ onUpload }: { onUpload?: (url: string) => void }) {
  const router = useRouter();
  const csrfToken = useCsrfToken();
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);

  const handleChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPreview(URL.createObjectURL(file));
    const formData = new FormData();
    formData.append("file", file);
    setUploading(true);
    try {
      const res = await fetch("/admin/api/upload", {
        method: "POST",
        body: formData,
        credentials: "include",
        headers: { "x-csrf-token": csrfToken },
      });
      const data = await res.json();
      if (!res.ok) {
        alert(data.error ?? "Upload failed");
        return;
      }
      if (onUpload) onUpload(data.url);
      // Re-render the gallery server component with the new row.
      router.refresh();
    } catch (err) {
      console.error(err);
      alert("Unexpected error");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="my-4 p-4 border rounded bg-white shadow-sm">
      <label className="block text-sm font-medium text-gray-700 mb-2">Upload picture</label>
      <input
        type="file"
        accept="image/*"
        disabled={uploading}
        onChange={handleChange}
        className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
      />
      {uploading && <p className="mt-2 text-xs text-blue-600">Uploading…</p>}
      {preview && (
        <div className="mt-3">
          <p className="text-xs text-gray-500 mb-1">Preview:</p>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={preview} alt="preview" className="h-32 w-auto object-cover rounded" />
        </div>
      )}
    </div>
  );
}
