"use client";

import { useRef, useState, type DragEvent } from "react";
import {
  ALLOWED_MIME_TYPES,
  validateImageDataUrl,
  validateImageFile,
} from "@/lib/validation";

export type OriginalPhoto = {
  dataUrl: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
};

type ImageUploaderProps = {
  photo: OriginalPhoto | null;
  disabled?: boolean;
  onPhotoChange: (photo: OriginalPhoto) => void;
};

export default function ImageUploader({
  photo,
  disabled = false,
  onPhotoChange,
}: ImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  function handleFile(file: File) {
    const fileError = validateImageFile(file.type, file.size);
    if (fileError) {
      setError(fileError.message);
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      const dataUrlError = validateImageDataUrl(dataUrl);
      if (dataUrlError) {
        setError(dataUrlError.message);
        return;
      }
      setError(null);
      onPhotoChange({
        dataUrl,
        fileName: file.name,
        mimeType: file.type,
        sizeBytes: file.size,
      });
    };
    reader.onerror = () => {
      setError("Não foi possível ler o arquivo. Tente novamente.");
    };
    reader.readAsDataURL(file);
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setIsDragging(false);
    if (disabled) return;
    const file = event.dataTransfer.files?.[0];
    if (file) handleFile(file);
  }

  return (
    <div>
      <div
        role="button"
        tabIndex={0}
        aria-label="Enviar foto do ambiente"
        onClick={() => !disabled && inputRef.current?.click()}
        onKeyDown={(event) => {
          if (!disabled && (event.key === "Enter" || event.key === " ")) {
            event.preventDefault();
            inputRef.current?.click();
          }
        }}
        onDragOver={(event) => {
          event.preventDefault();
          if (!disabled) setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={`flex min-h-48 cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-6 text-center transition focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${
          isDragging
            ? "border-amber-500 bg-amber-50"
            : "border-stone-300 bg-white hover:border-amber-400 hover:bg-stone-100"
        } ${disabled ? "pointer-events-none opacity-60" : ""}`}
      >
        {photo ? (
          <div className="flex w-full flex-col items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={photo.dataUrl}
              alt={`Pré-visualização de ${photo.fileName}`}
              className="max-h-72 w-auto max-w-full rounded-xl object-contain shadow-sm"
            />
            <p className="text-sm text-stone-500">
              {photo.fileName} — clique ou arraste outra foto para substituir
            </p>
          </div>
        ) : (
          <>
            <span aria-hidden className="mb-2 text-4xl">
              📷
            </span>
            <p className="font-medium">
              Clique para escolher ou arraste a foto do seu ambiente aqui
            </p>
            <p className="mt-1 text-sm text-stone-500">
              JPEG, PNG ou WebP · até 10 MB
            </p>
          </>
        )}
      </div>
      <input
        ref={inputRef}
        type="file"
        accept={ALLOWED_MIME_TYPES.join(",")}
        className="hidden"
        disabled={disabled}
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) handleFile(file);
          event.target.value = "";
        }}
      />
      {error && (
        <p role="alert" className="mt-2 text-sm font-medium text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
