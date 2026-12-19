import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { AlertCircle, ArrowLeft, CheckCircle2, Loader2, Sparkles } from "lucide-react";
import UploadDropzone from "../components/UploadDropzone";
import { useAppContext } from "../context/AppContext";
import type { DocumentRecord, IdDocument } from "../types";

export default function Upload() {
  const { api } = useAppContext();
  const navigate = useNavigate();

  const [file, setFile] = useState<File | null>(null);
  const [savedIds, setSavedIds] = useState<IdDocument[]>([]);
  const [loadingIds, setLoadingIds] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchIds = async () => {
      try {
        const { data } = await api.get<{ success: boolean; idDocuments: IdDocument[] }>("/ids");
        if (data.success) setSavedIds(data.idDocuments);
      } catch (err) {
        console.error("Failed to check saved IDs:", err);
      } finally {
        setLoadingIds(false);
      }
    };
    fetchIds();
  }, [api]);

  const handleAutofill = async () => {
    if (!file) return;
    setProcessing(true);
    setError("");

    try {
      const formData = new FormData();
      formData.append("file", file);

      const { data } = await api.post<{ success: boolean; document: DocumentRecord }>(
        "/forms/autofill",
        formData,
        { headers: { "Content-Type": "multipart/form-data" } }
      );

      if (data.success) {
        navigate(`/forms/${data.document._id}`);
      }
    } catch (err) {
      if (axios.isAxiosError(err)) {
        setError(err.response?.data?.message || "Failed to auto-fill form");
      } else {
        setError("Unexpected error during form auto-fill.");
      }
    } finally {
      setProcessing(false);
    }
  };

  return (
    <main className="mx-auto max-w-2xl px-4 py-6 sm:px-6 sm:py-10">
      <button
        onClick={() => navigate("/")}
        className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Dashboard
      </button>

      <h1 className="text-2xl font-bold text-slate-900">Upload Form to Auto-Fill</h1>
      <p className="mt-1 text-sm text-slate-500">
        Snap a photo or upload a blank form. DrishtiDoc will match and fill fields using your saved IDs.
      </p>

      {/* ID Vault Status Banner */}
      {!loadingIds && (
        <div
          className={`mt-4 flex items-start gap-3 rounded-xl border px-4 py-3 text-sm ${
            savedIds.length > 0
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-amber-200 bg-amber-50 text-amber-800"
          }`}
        >
          {savedIds.length > 0 ? (
            <>
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              <div>
                Using{" "}
                <span className="font-semibold">
                  {savedIds.length} saved {savedIds.length === 1 ? "ID" : "IDs"}
                </span>{" "}
                ({savedIds.map((d) => d.idType).join(", ")}) to auto-fill this form.
              </div>
            </>
          ) : (
            <>
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
              <div>
                You haven’t uploaded any IDs yet.{" "}
                <Link to="/ids" className="font-semibold underline">
                  Add an ID first
                </Link>{" "}
                so DrishtiDoc can auto-fill your personal details.
              </div>
            </>
          )}
        </div>
      )}

      {error && (
        <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="mt-6">
        <UploadDropzone
          selectedFile={file}
          onFileSelect={(selected) => {
            setFile(selected);
            setError("");
          }}
          disabled={processing}
        />
      </div>

      {file && (
        <button
          onClick={handleAutofill}
          disabled={processing}
          className="mt-6 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:opacity-60"
        >
          {processing ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" />
              Scanning Form & Mapping ID Details...
            </>
          ) : (
            <>
              <Sparkles className="h-5 w-5" />
              Auto-Fill This Form
            </>
          )}
        </button>
      )}
    </main>
  );
}