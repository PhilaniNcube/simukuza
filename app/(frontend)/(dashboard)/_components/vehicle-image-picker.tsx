"use client";
/* eslint-disable @next/next/no-img-element */

import { useRef, useState, type DragEvent } from "react";
import {
  AlertCircle,
  CheckCircle2,
  CircleDashed,
  ImagePlus,
  Star,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type QueuedImage = {
  id: string;
  file: File;
  previewUrl: string;
  status: "queued" | "uploading" | "uploaded" | "error";
  error?: string;
};

type VehicleImagePickerProps = {
  items: QueuedImage[];
  disabled?: boolean;
  maxFiles?: number;
  maxFileSizeMb?: number;
  validationError?: string | null;
  onAddFiles: (files: FileList | File[]) => void;
  onRemove: (id: string) => void;
  onSetCover: (id: string) => void;
};

function formatFileSize(bytes: number): string {
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function VehicleImagePicker({
  items,
  disabled = false,
  maxFiles = 12,
  maxFileSizeMb = 10,
  validationError,
  onAddFiles,
  onRemove,
  onSetCover,
}: VehicleImagePickerProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    if (!disabled) {
      setIsDragging(true);
    }
  };

  const handleDragLeave = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    if (disabled || !event.dataTransfer.files.length) return;
    onAddFiles(event.dataTransfer.files);
  };

  const remaining = Math.max(0, maxFiles - items.length);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-sm font-medium leading-none">Vehicle Photos</p>
          <p className="mt-1 text-xs text-muted-foreground">
            Upload up to {maxFiles} images ({maxFileSizeMb} MB max each). The
            first image is used as the cover photo.
          </p>
        </div>
        <span className="text-xs text-muted-foreground">
          {items.length} / {maxFiles} selected
        </span>
      </div>

      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={cn(
          "flex flex-col items-center justify-center rounded-lg border-2 border-dashed p-6 text-center transition-colors",
          isDragging
            ? "border-primary bg-primary/5"
            : "border-gray-200 bg-gray-50/60",
          disabled && "pointer-events-none opacity-60"
        )}
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple
          disabled={disabled || remaining === 0}
          className="sr-only"
          onChange={(event) => {
            if (event.target.files?.length) {
              onAddFiles(event.target.files);
            }
            // Reset so selecting the same file again still triggers onChange.
            event.target.value = "";
          }}
        />
        <ImagePlus className="mb-2 h-8 w-8 text-muted-foreground" />
        <p className="text-sm font-medium text-gray-800">
          Drop vehicle photos here
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          JPG, PNG, or WebP · up to {maxFileSizeMb} MB each
        </p>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="mt-3"
          disabled={disabled || remaining === 0}
          onClick={() => inputRef.current?.click()}
        >
          Select Images
        </Button>
      </div>

      {validationError ? (
        <p
          className="flex items-center gap-1.5 text-sm text-red-600"
          role="alert"
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{validationError}</span>
        </p>
      ) : null}

      {items.length > 0 ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
          {items.map((item, index) => {
            const isCover = index === 0;
            return (
              <div
                key={item.id}
                className="group relative overflow-hidden rounded-lg border bg-white"
              >
                <div className="relative aspect-square w-full bg-gray-100">
                  <img
                    src={item.previewUrl}
                    alt={item.file.name}
                    className="h-full w-full object-cover"
                  />

                  {isCover ? (
                    <Badge className="absolute left-1.5 top-1.5 bg-primary text-primary-foreground">
                      Cover
                    </Badge>
                  ) : null}

                  {!disabled && item.status === "queued" ? (
                    <button
                      type="button"
                      onClick={() => onRemove(item.id)}
                      aria-label={`Remove ${item.file.name}`}
                      className="absolute right-1.5 top-1.5 rounded-full bg-black/70 p-1 text-white transition hover:bg-red-600"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  ) : null}

                  {item.status === "uploading" ? (
                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/50 text-white">
                      <CircleDashed className="h-6 w-6 animate-spin" />
                      <span className="mt-1 text-xs">Uploading...</span>
                    </div>
                  ) : null}

                  {item.status === "uploaded" ? (
                    <div className="absolute inset-0 flex items-center justify-center bg-emerald-900/40 text-white">
                      <CheckCircle2 className="h-7 w-7" />
                    </div>
                  ) : null}

                  {item.status === "error" ? (
                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-red-900/65 p-2 text-center text-white">
                      <AlertCircle className="h-6 w-6" />
                      <span className="mt-1 text-[11px] leading-tight">
                        {item.error || "Upload failed"}
                      </span>
                    </div>
                  ) : null}
                </div>

                <div className="flex items-center justify-between gap-1 px-2 py-1.5">
                  <span
                    className="truncate text-[11px] text-muted-foreground"
                    title={item.file.name}
                  >
                    {formatFileSize(item.file.size)}
                  </span>
                  {!isCover && !disabled && item.status === "queued" ? (
                    <button
                      type="button"
                      onClick={() => onSetCover(item.id)}
                      className="inline-flex shrink-0 items-center gap-1 text-[11px] font-medium text-primary hover:underline"
                    >
                      <Star className="h-3 w-3" />
                      Set Cover
                    </button>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
