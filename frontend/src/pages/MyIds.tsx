import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import {
  ArrowRight,
  CreditCard,
  Loader2,
  Plus,
  Save,
  Sparkles,
  Trash2,
} from "lucide-react";
import UploadDropzone from "../components/UploadDropzone";
import { useAppContext } from "../context/AppContext";
import type { IdDocument, IdField } from "../types";

export default function MyIds() {
  const { api } = useAppContext();

  const [ids, setIds] = useState<IdDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [extracting, setExtracting] = useState(false);
  const [error, setError] = useState("");
  const [savingId, setSavingId] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  useEffect(() => {
    const fetchIds = async () => {
      try {
        const { data } = await api.get<{ success: boolean; idDocuments: IdDocument[] }>("/ids");
        if (data.success) setIds(data.idDocuments);
      } catch (err) {
        console.error("Failed to fetch IDs:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchIds();
  }, [api]);

  const handleExtractId = async () => {
    if (!selectedFile) return;
    setExtracting(true);
    setError("");

    try {
      const formData = new FormData();
      formData.append("file", selectedFile);

      const { data } = await api.post<{ success: boolean; idDocument: IdDocument }>(
        "/ids/extract",
        formData,
        { headers: { "Content-Type": "multipart/form-data" } }
      );

      if (data.success) {
        setIds((prev) => [data.idDocument, ...prev]);
        setSelectedFile(null);
      }
    } catch (err) {
      if (axios.isAxiosError(err)) {
        setError(err.response?.data?.message || "Failed to extract ID details");
      } else {
        setError("Unexpected error while scanning ID.");
      }
    } finally {
      setExtracting(false);
    }
  };

  const updateLocalField = (docId: string, fieldIndex: number, patch: Partial<IdField>) => {
    setIds((prev) =>
      prev.map((doc) => {
        if (doc._id !== docId) return doc;
        const updatedFields = doc.fields.map((f, i) =>
          i === fieldIndex ? { ...f, ...patch } : f
        );
        return { ...doc, fields: updatedFields };
      })
    );
  };

  const addLocalField = (docId: string) => {
    setIds((prev) =>
      prev.map((doc) =>
        doc._id === docId
          ? {
              ...doc,
              fields: [
                ...doc.fields,
                { key: `field_${doc.fields.length + 1}`, label: "New Detail", value: "" },
              ],
            }
          : doc
      )
    );
  };

  const removeLocalField = (docId: string, fieldIndex: number) => {
    setIds((prev) =>
      prev.map((doc) =>
        doc._id === docId
          ? { ...doc, fields: doc.fields.filter((_, i) => i !== fieldIndex) }
          : doc
      )
    );
  };

  const handleSaveId = async (doc: IdDocument) => {
    setSavingId(doc._id);
    try {
      const { data } = await api.put<{ success: boolean; idDocument: IdDocument }>(
        `/ids/${doc._id}`,
        { idType: doc.idType, fields: doc.fields }
      );
      if (data.success) {
        setIds((prev) => prev.map((item) => (item._id === doc._id ? data.idDocument : item)));
        setSavedNotice(doc._id);
        setTimeout(() => setSavedNotice(null), 2500);
      }
    } catch (err) {
      console.error("Failed to save ID:", err);
    } finally {
      setSavingId(null);
    }
  };

  const handleDeleteId = async (docId: string) => {
    try {
      await api.delete(`/ids/${docId}`);
      setIds((prev) => prev.filter((item) => item._id !== docId));
    } catch (err) {
      console.error("Failed to delete ID:", err);
    }
  };

  return (
    <main className="mx-auto max-w-4xl px-4 py-6 pb-20 sm:px-6 sm:py-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My Saved IDs</h1>
          <p className="mt-1 text-sm text-slate-500">
            Upload your IDs once. DrishtiDoc uses these details to auto-fill any blank form you upload.
          </p>
        </div>
        {ids.length > 0 && (
          <Link
            to="/fill-form"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            Fill a Form
            <ArrowRight className="h-4 w-4" />
          </Link>
        )}
      </div>

      {/* Upload / Scan New ID */}
      <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <h2 className="mb-3 text-base font-semibold text-slate-900">Add a New ID</h2>

        {error && (
          <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <UploadDropzone
          selectedFile={selectedFile}
          onFileSelect={(file) => {
            setSelectedFile(file);
            setError("");
          }}
          disabled={extracting}
        />

        {selectedFile && (
          <button
            onClick={handleExtractId}
            disabled={extracting}
            className="mt-4 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60"
          >
            {extracting ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                Extracting ID Details...
              </>
            ) : (
              <>
                <Sparkles className="h-5 w-5" />
                Extract & Save ID to Vault
              </>
            )}
          </button>
        )}
      </section>

      {/* Saved IDs List */}
      <section className="mt-8">
        <h2 className="text-lg font-bold text-slate-900">
          Saved Identity Vault ({ids.length})
        </h2>

        {loading ? (
          <div className="flex justify-center py-14 text-slate-500">
            <Loader2 className="h-6 w-6 animate-spin" />
          </div>
        ) : ids.length === 0 ? (
          <div className="mt-4 rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
            <CreditCard className="mx-auto h-10 w-10 text-slate-300" />
            <p className="mt-3 text-sm font-medium text-slate-700">No IDs saved yet</p>
            <p className="mt-1 text-xs text-slate-500">
              Scan or upload an Aadhaar, PAN, Passport, or College ID above to get started.
            </p>
          </div>
        ) : (
          <div className="mt-4 space-y-5">
            {ids.map((doc) => (
              <div
                key={doc._id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
                  <div>
                    <span className="inline-flex items-center rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700">
                      {doc.idType}
                    </span>
                    <p className="mt-1 text-xs text-slate-400">
                      {doc.originalFilename} • Added {new Date(doc.createdAt).toLocaleDateString()}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => addLocalField(doc._id)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Field
                    </button>
                    <button
                      type="button"
                      disabled={savingId === doc._id}
                      onClick={() => handleSaveId(doc)}
                      className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
                    >
                      {savingId === doc._id ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Save className="h-3.5 w-3.5" />
                      )}
                      {savedNotice === doc._id ? "Saved!" : "Save"}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteId(doc._id)}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                      aria-label="Delete ID"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {doc.fields.map((field, idx) => (
                    <div
                      key={`${doc._id}-${idx}`}
                      className="rounded-xl border border-slate-200 p-3"
                    >
                      <div className="mb-1 flex items-center justify-between gap-2">
                        <input
                          type="text"
                          value={field.label}
                          onChange={(e) =>
                            updateLocalField(doc._id, idx, { label: e.target.value })
                          }
                          className="w-full text-xs font-semibold text-slate-600 outline-none focus:text-indigo-600"
                        />
                        <button
                          type="button"
                          onClick={() => removeLocalField(doc._id, idx)}
                          className="text-slate-300 hover:text-red-500"
                          aria-label="Remove detail"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <input
                        type="text"
                        value={field.value}
                        onChange={(e) =>
                          updateLocalField(doc._id, idx, { value: e.target.value })
                        }
                        className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                      />
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}