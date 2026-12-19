import { useEffect, useRef, useState, type DragEvent } from "react";
import { Camera, FileText, Smartphone, Trash2, UploadCloud } from "lucide-react";
import CameraCapture from "./CameraCapture";

interface UploadDropzoneProps {
  selectedFile: File | null;
  onFileSelect: (file: File | null) => void;
  disabled?: boolean;
}

export default function UploadDropzone({
  selectedFile,
  onFileSelect,
  disabled = false,
}: UploadDropzoneProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const nativeCameraRef = useRef<HTMLInputElement | null>(null);

  const [isDragging, setIsDragging] = useState(false);
  const [showCamera, setShowCamera] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!selectedFile || !selectedFile.type.startsWith("image/")) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(selectedFile);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [selectedFile]);

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (disabled) return;
    const file = e.dataTransfer.files?.[0];
    if (file) onFileSelect(file);
  };

  return (
    <div className="space-y-4">
      {!selectedFile ? (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            if (!disabled) setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={`flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-6 text-center transition sm:p-10 ${
            isDragging
              ? "border-indigo-500 bg-indigo-50"
              : "border-slate-300 bg-white hover:border-indigo-400"
          }`}
        >
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
            <UploadCloud className="h-7 w-7" />
          </div>

          <h3 className="text-base font-semibold text-slate-900 sm:text-lg">
            Upload or scan your document
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            PNG, JPG, WEBP, or PDF up to 10 MB
          </p>

          {/* Action Buttons — stacked on mobile, inline on larger screens */}
          <div className="mt-6 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <button
              type="button"
              disabled={disabled}
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-700 disabled:opacity-50"
            >
              <UploadCloud className="h-4 w-4" />
              Browse Files
            </button>

            <button
              type="button"
              disabled={disabled}
              onClick={() => setShowCamera(true)}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
            >
              <Camera className="h-4 w-4" />
              Live Camera
            </button>

            <button
              type="button"
              disabled={disabled}
              onClick={() => nativeCameraRef.current?.click()}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50 sm:hidden"
            >
              <Smartphone className="h-4 w-4" />
              Phone Camera
            </button>
          </div>

          {/* Standard file input */}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp,application/pdf"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) onFileSelect(file);
              e.target.value = "";
            }}
          />

          {/* Native mobile camera input */}
          <input
            ref={nativeCameraRef}
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) onFileSelect(file);
              e.target.value = "";
            }}
          />
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          {previewUrl ? (
            <div className="flex max-h-80 items-center justify-center bg-slate-100 p-3">
              <img
                src={previewUrl}
                alt="Selected document preview"
                className="max-h-72 rounded-lg object-contain"
              />
            </div>
          ) : (
            <div className="flex items-center gap-3 bg-slate-50 p-6">
              <FileText className="h-10 w-10 text-indigo-600" />
              <div>
                <p className="font-medium text-slate-900">{selectedFile.name}</p>
                <p className="text-xs text-slate-500">
                  {(selectedFile.size / 1024 / 1024).toFixed(2)} MB • PDF Document
                </p>
              </div>
            </div>
          )}

          <div className="flex items-center justify-between border-t border-slate-200 px-4 py-3">
            <span className="truncate text-sm font-medium text-slate-700">
              {selectedFile.name}
            </span>
            <button
              type="button"
              disabled={disabled}
              onClick={() => onFileSelect(null)}
              className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:opacity-50"
            >
              <Trash2 className="h-4 w-4" />
              Remove
            </button>
          </div>
        </div>
      )}

      {showCamera && (
        <CameraCapture
          onCapture={(file) => {
            onFileSelect(file);
            setShowCamera(false);
          }}
          onClose={() => setShowCamera(false)}
        />
      )}
    </div>
  );
}