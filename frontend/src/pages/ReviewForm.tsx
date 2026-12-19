import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  Loader2,
  Plus,
  Save,
  Sparkles,
  Trash2,
} from "lucide-react";
import { useAppContext } from "../context/AppContext";
import type { DocumentRecord, FormField } from "../types";

function toIsoDate(value: string): string {
  const trimmed = value.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return trimmed;

  // Match DD/MM/YYYY or DD-MM-YYYY
  const dmy = trimmed.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/);
  if (dmy) {
    const [, day, month, year] = dmy;
    return `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;
  }

  return trimmed;
}

export default function ReviewForm() {
  const { id } = useParams<{ id: string }>();
  const { api } = useAppContext();
  const navigate = useNavigate();

  const [doc, setDoc] = useState<DocumentRecord | null>(null);
  const [formTitle, setFormTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [fields, setFields] = useState<FormField[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState("");
  const [copied, setCopied] = useState(false);
  const [showRawText, setShowRawText] = useState(false);

  useEffect(() => {
    const fetchDoc = async () => {
      try {
        const { data } = await api.get<{ success: boolean; document: DocumentRecord }>(
          `/forms/${id}`
        );
        if (data.success) {
          setDoc(data.document);
          setFormTitle(data.document.formTitle);
          setSummary(data.document.summary);
          setFields(
            data.document.fields.map((f) =>
              f.field_type === "date" && f.value ? { ...f, value: toIsoDate(f.value) } : f
            )
          );
        }
      } catch (err) {
        console.error("Failed to load form:", err);
        navigate("/");
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchDoc();
  }, [api, id, navigate]);

  const updateFieldValue = (index: number, value: string) => {
    setFields((prev) =>
      prev.map((f, i) => (i === index ? { ...f, value } : f))
    );
  };

  const updateFieldLabel = (index: number, label: string) => {
    const key = label
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "_")
      .replace(/^_|_$/g, "");
    setFields((prev) =>
      prev.map((f, i) => (i === index ? { ...f, label, key: key || f.key } : f))
    );
  };

  const addField = () => {
    setFields((prev) => [
      ...prev,
      {
        key: `custom_field_${prev.length + 1}`,
        label: "New Field",
        value: "",
        field_type: "text",
        filled_from_id: false,
      },
    ]);
  };

  const removeField = (index: number) => {
    setFields((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSave = async (status: "draft" | "confirmed") => {
    if (!id) return;
    setSaving(true);
    setSavedMsg("");
    try {
      const { data } = await api.put<{ success: boolean; document: DocumentRecord }>(
        `/forms/${id}`,
        { formTitle, summary, fields, status }
      );
      if (data.success) {
        setDoc(data.document);
        setSavedMsg(status === "confirmed" ? "Form confirmed & saved!" : "Draft saved!");
        setTimeout(() => setSavedMsg(""), 3000);
      }
    } catch (err) {
      console.error("Save failed:", err);
    } finally {
      setSaving(false);
    }
  };

  const buildExportObject = () => {
    const mapped: Record<string, string> = {};
    fields.forEach((f) => {
      mapped[f.key] = f.value;
    });
    return { formTitle, summary, fields: mapped };
  };

  const handleCopyJson = async () => {
    await navigator.clipboard.writeText(JSON.stringify(buildExportObject(), null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadJson = () => {
    const blob = new Blob([JSON.stringify(buildExportObject(), null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${formTitle.toLowerCase().replace(/\s+/g, "-") || "form"}-filled.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading || !doc) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center text-slate-500">
        <Loader2 className="h-6 w-6 animate-spin" />
      </div>
    );
  }

  const autoFilledCount = fields.filter((f) => f.filled_from_id).length;

  return (
    <main className="mx-auto max-w-4xl px-4 py-6 pb-24 sm:px-6 sm:py-8">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          onClick={() => navigate("/")}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Dashboard
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopyJson}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-emerald-600" />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )}
            {copied ? "Copied" : "Copy JSON"}
          </button>
          <button
            type="button"
            onClick={handleDownloadJson}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <Download className="h-3.5 w-3.5" />
            Export
          </button>
        </div>
      </div>

      {/* Form Metadata & Summary */}
      <section className="mt-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex-1">
            <label className="text-xs font-medium tracking-wide text-slate-400 uppercase">
              Form Title
            </label>
            <input
              type="text"
              value={formTitle}
              onChange={(e) => setFormTitle(e.target.value)}
              className="mt-1 block w-full rounded-lg border border-transparent bg-slate-50 px-3 py-1.5 text-lg font-bold text-slate-900 outline-none focus:border-indigo-400 focus:bg-white"
            />
          </div>
          <div className="flex items-center gap-2 self-start">
            <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
              <Sparkles className="h-3.5 w-3.5" />
              {autoFilledCount} / {fields.length} auto-filled
            </span>
            <span
              className={`rounded-full px-3 py-1 text-xs font-semibold ${doc.status === "confirmed"
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-amber-50 text-amber-700"
                }`}
            >
              {doc.status === "confirmed" ? "Confirmed" : "Draft"}
            </span>
          </div>
        </div>

        <p className="mt-2 text-xs text-slate-400">Source Form: {doc.originalFilename}</p>

        <div className="mt-4">
          <label className="text-xs font-medium tracking-wide text-slate-400 uppercase">
            Summary
          </label>
          <textarea
            rows={2}
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-700 outline-none focus:border-indigo-400 focus:bg-white"
          />
        </div>
      </section>

      {/* Auto-Filled Form Fields */}
      <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Auto-Filled Form</h2>
            <p className="text-xs text-slate-500">
              Review pre-filled details and complete any remaining fields
            </p>
          </div>
          <button
            type="button"
            onClick={addField}
            className="inline-flex items-center gap-1 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Field
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {fields.map((field, index) => (
            <div
              key={`${field.key}-${index}`}
              className={`rounded-xl border p-3.5 ${field.filled_from_id
                  ? "border-emerald-200 bg-emerald-50/30"
                  : "border-amber-200 bg-amber-50/30"
                } ${field.field_type === "textarea" ? "sm:col-span-2" : ""}`}
            >
              <div className="mb-2 flex items-center justify-between gap-2">
                <input
                  type="text"
                  value={field.label}
                  onChange={(e) => updateFieldLabel(index, e.target.value)}
                  className="w-full bg-transparent text-xs font-semibold text-slate-800 outline-none focus:text-indigo-600"
                />
                <span
                  className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${field.filled_from_id
                      ? "bg-emerald-100 text-emerald-700"
                      : "bg-amber-100 text-amber-700"
                    }`}
                >
                  {field.filled_from_id ? "From ID" : "Needs Input"}
                </span>
                <button
                  type="button"
                  onClick={() => removeField(index)}
                  className="text-slate-400 hover:text-red-600"
                  aria-label="Remove field"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>

              {field.field_type === "textarea" ? (
                <textarea
                  rows={2}
                  value={field.value}
                  placeholder="Enter value..."
                  onChange={(e) => updateFieldValue(index, e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                />
              ) : (
                <input
                  type={
                    field.field_type === "date" &&
                      field.value &&
                      !/^\d{4}-\d{2}-\d{2}$/.test(field.value)
                      ? "text"
                      : ["text", "email", "date", "number", "tel"].includes(field.field_type)
                        ? field.field_type
                        : "text"
                  }
                  value={field.value}
                  placeholder="Enter value..."
                  onChange={(e) => updateFieldValue(index, e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                />
              )}
            </div>
          ))}
        </div>

        {savedMsg && (
          <div className="mt-4 rounded-xl bg-emerald-50 px-4 py-2.5 text-sm font-medium text-emerald-700">
            {savedMsg}
          </div>
        )}

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-end">
          <button
            type="button"
            disabled={saving}
            onClick={() => handleSave("draft")}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            <Save className="h-4 w-4" />
            Save Draft
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => handleSave("confirmed")}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <CheckCircle2 className="h-4 w-4" />
            )}
            Confirm & Save Form
          </button>
        </div>
      </section>

      {/* Collapsible Raw OCR Text */}
      <section className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <button
          type="button"
          onClick={() => setShowRawText((prev) => !prev)}
          className="flex w-full items-center justify-between px-5 py-4 text-left text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          <span>Raw Form OCR Text</span>
          {showRawText ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </button>
        {showRawText && (
          <pre className="max-h-72 overflow-auto border-t border-slate-200 bg-slate-50 p-5 text-xs whitespace-pre-wrap text-slate-600">
            {doc.rawText}
          </pre>
        )}
      </section>
    </main>
  );
}