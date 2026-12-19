import { useEffect, useRef, useState } from "react";
import { Camera, RefreshCw, X } from "lucide-react";

interface CameraCaptureProps {
  onCapture: (file: File) => void;
  onClose: () => void;
}

export default function CameraCapture({ onCapture, onClose }: CameraCaptureProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [facingMode, setFacingMode] = useState<"environment" | "user">("environment");
  const [error, setError] = useState<string>("");
  const [ready, setReady] = useState(false);

  const stopStream = () => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
  };

  useEffect(() => {
    let active = true;

    const startCamera = async () => {
      setError("");
      setReady(false);
      stopStream();

      if (!navigator.mediaDevices?.getUserMedia) {
        setError("Camera access requires HTTPS or localhost. Try the 'Native Camera' option instead.");
        return;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: facingMode },
            width: { ideal: 1920 },
            height: { ideal: 1080 },
          },
          audio: false,
        });

        if (!active) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }

        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
          setReady(true);
        }
      } catch (err) {
        console.error("Camera error:", err);
        setError("Unable to access camera. Please allow camera permission or use file upload.");
      }
    };

    startCamera();

    return () => {
      active = false;
      stopStream();
    };
  }, [facingMode]);

  const handleCapture = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas || !ready) return;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        const file = new File([blob], `camera-scan-${Date.now()}.jpg`, {
          type: "image/jpeg",
        });
        stopStream();
        onCapture(file);
      },
      "image/jpeg",
      0.92
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-black">
      {/* Top Bar */}
      <div className="flex items-center justify-between px-4 py-3 text-white">
        <span className="text-sm font-medium">Align document within frame</span>
        <button
          onClick={() => {
            stopStream();
            onClose();
          }}
          className="rounded-full bg-white/10 p-2 hover:bg-white/20"
          aria-label="Close camera"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Live Preview */}
      <div className="relative flex flex-1 items-center justify-center overflow-hidden">
        {error ? (
          <div className="max-w-sm rounded-xl bg-white/10 p-6 text-center text-sm text-white">
            <p>{error}</p>
            <button
              onClick={onClose}
              className="mt-4 rounded-lg bg-indigo-600 px-4 py-2 font-medium text-white"
            >
              Go Back
            </button>
          </div>
        ) : (
          <>
            <video
              ref={videoRef}
              playsInline
              muted
              className="h-full w-full object-cover"
            />
            {/* Document Framing Overlay */}
            <div className="pointer-events-none absolute inset-6 rounded-2xl border-2 border-dashed border-white/60 sm:inset-12" />
          </>
        )}
      </div>

      {/* Bottom Controls */}
      {!error && (
        <div className="flex items-center justify-around bg-black/90 px-6 py-6">
          <button
            onClick={() => setFacingMode((prev) => (prev === "environment" ? "user" : "environment"))}
            className="flex h-12 w-12 items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/25"
            aria-label="Switch camera"
          >
            <RefreshCw className="h-5 w-5" />
          </button>

          <button
            onClick={handleCapture}
            disabled={!ready}
            className="flex h-16 w-16 items-center justify-center rounded-full border-4 border-white bg-indigo-600 text-white shadow-lg transition active:scale-95 disabled:opacity-50"
            aria-label="Capture photo"
          >
            <Camera className="h-7 w-7" />
          </button>

          <div className="w-12" />
        </div>
      )}

      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
}