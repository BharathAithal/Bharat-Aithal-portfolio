'use client';

import { useEffect, useRef, useState } from 'react';
import { Upload, X, Image as ImageIcon, Loader2, CheckCircle2 } from 'lucide-react';
import { resolveImageUrl } from '@portfoliobharat/util';
import { adminApi } from '../lib/adminApi';

const ALLOWED_IMAGE_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/webp',
  'image/gif',
  'image/svg+xml',
]);
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

interface ImageUploaderProps {
  label: string;
  value: string;
  onChange: (newValue: string) => void;
  folder?: string;
  helperText?: string;
}

export default function ImageUploader({
  label,
  value,
  onChange,
  folder = 'general',
  helperText,
}: ImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const mountedRef = useRef(true);
  const uploadSeqRef = useRef(0);
  const dragDepthRef = useRef(0);

  const [uploading, setUploading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [imgBroken, setImgBroken] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const previewUrl = resolveImageUrl(value);

  const handleFile = async (file: File) => {
    if (uploading) return;
    if (!ALLOWED_IMAGE_TYPES.has(file.type.toLowerCase())) {
      setError('Unsupported file type. Please choose a PNG, JPG, WebP, GIF, or SVG image.');
      return;
    }
    if (file.size === 0 || file.size > MAX_IMAGE_BYTES) {
      setError('Image file must be between 1 byte and 5MB.');
      return;
    }

    const seq = ++uploadSeqRef.current;
    setError('');
    setImgBroken(false);
    setUploading(true);
    try {
      const uploaded = await adminApi.uploadImage(file, folder);
      if (mountedRef.current && seq === uploadSeqRef.current) {
        onChange(uploaded.url);
      }
    } catch (err) {
      if (mountedRef.current && seq === uploadSeqRef.current) {
        setError(err instanceof Error ? err.message : 'Upload failed');
      }
    } finally {
      if (mountedRef.current && seq === uploadSeqRef.current) {
        setUploading(false);
      }
    }
  };

  return (
    <div className="space-y-2">
      <label className="block text-sm font-semibold text-slate-700">
        {label}
      </label>

      <div className="flex flex-col sm:flex-row gap-4 items-stretch sm:items-center">
        <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-slate-100 flex items-center justify-center">
          {previewUrl && !imgBroken ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={previewUrl}
              alt={label}
              onError={() => setImgBroken(true)}
              className="h-full w-full object-contain bg-white p-1"
            />
          ) : (
            <ImageIcon className="h-7 w-7 text-slate-400" />
          )}
          {previewUrl && !uploading && (
            <button
              type="button"
              onClick={() => {
                uploadSeqRef.current += 1;
                setImgBroken(false);
                setError('');
                onChange('');
              }}
              className="absolute right-1 top-1 rounded-full bg-slate-900/75 p-1 text-white hover:bg-rose-600 transition cursor-pointer"
              title="Remove image"
              aria-label={`Remove ${label}`}
            >
              <X className="h-3 w-3" />
            </button>
          )}
        </div>

        <div
          onDragEnter={(e) => {
            e.preventDefault();
            dragDepthRef.current += 1;
            if (!uploading) setIsDragging(true);
          }}
          onDragOver={(e) => {
            e.preventDefault();
          }}
          onDragLeave={(e) => {
            e.preventDefault();
            dragDepthRef.current = Math.max(0, dragDepthRef.current - 1);
            if (dragDepthRef.current === 0) setIsDragging(false);
          }}
          onDrop={(e) => {
            e.preventDefault();
            dragDepthRef.current = 0;
            setIsDragging(false);
            if (uploading) return;
            const file = e.dataTransfer.files?.[0];
            if (file) void handleFile(file);
          }}
          className={`flex-1 rounded-xl border-2 border-dashed px-4 py-3.5 transition ${
            isDragging
              ? 'border-sky-400 bg-sky-50/70'
              : 'border-slate-200 bg-slate-50/60 hover:border-slate-300'
          }`}
        >
          <input
            ref={inputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void handleFile(file);
              e.target.value = '';
            }}
          />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                disabled={uploading}
                onClick={() => inputRef.current?.click()}
                className="inline-flex items-center gap-2 rounded-lg bg-sky-600 px-3.5 py-2 text-xs font-semibold text-white shadow-2xs hover:bg-sky-700 disabled:opacity-60 transition cursor-pointer"
              >
                {uploading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Upload className="h-4 w-4" />
                )}
                <span>
                  {uploading
                    ? 'Uploading...'
                    : previewUrl
                    ? 'Change Image'
                    : 'Upload Image File'}
                </span>
              </button>

              {previewUrl && !uploading && (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                  <CheckCircle2 className="h-3 w-3" />
                  Image ready
                </span>
              )}
            </div>

            <span className="text-[11px] text-slate-400">
              Drag &amp; drop or browse (PNG, JPG, WebP, SVG • max 5MB)
            </span>
          </div>

          {helperText && (
            <p className="mt-2 text-xs text-slate-500">{helperText}</p>
          )}
          {error && <p className="mt-2 text-xs font-medium text-rose-600">{error}</p>}
        </div>
      </div>
    </div>
  );
}
