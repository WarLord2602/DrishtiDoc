import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  CreditCard,
  FileText,
  Loader2,
  Search,
  Sparkles,
  Trash2,
} from "lucide-react";
import { useAppContext } from "../context/AppContext";
import type { DocumentRecord, IdDocument } from "../types";

export default function Dashboard() {
  const { api, user } = useAppContext();
  const [documents, setDocuments] = useState<DocumentRecord[]>([]);
  const [idCount, setIdCount] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [formsRes, idsRes] = await Promise.all([
          api.get<{ success: boolean; documents: DocumentRecord[] }>("/forms"),
          api.get<{ success: boolean; idDocuments: IdDocument[] }>("/ids"),
        ]);
        if (formsRes.data.success) setDocuments(formsRes.data.documents);
        if (idsRes.data.success) setIdCount(idsRes.data.idDocuments.length);
      } catch (err) {
        console.error("Failed to fetch dashboard data:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [api]);

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    try {
      await api.delete(`/forms/${id}`);
      setDocuments((prev) => prev.filter((doc) => doc._id !== id));
    } catch (err) {
      console.error("Delete failed:", err);
    } finally {
      setDeletingId(null);
    }
  };

  const filtered = documents.filter((doc) => {
    const q = search.toLowerCase();
    return (
      doc.formTitle.toLowerCase().includes(q) ||
      doc.originalFilename.toLowerCase().includes(q) ||
      doc.summary.toLowerCase().includes(q)
    );
  });

  return (
    <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Welcome, {user?.name?.split(" ")[0] || "there"}
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Store your IDs once, then auto-fill any blank form in seconds.
        </p>
      </div>

      {/* Two Primary Action Cards */}
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Link
          to="/ids"
          className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-indigo-300 hover:shadow-md"
        >
          <div>
            <div className="flex items-center justify-between">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                <CreditCard className="h-6 w-6" />
              </div>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                {idCount} {idCount === 1 ? "ID saved" : "IDs saved"}
              </span>
            </div>
            <h2 className="mt-4 text-lg font-bold text-slate-900">1. Upload Your IDs</h2>
            <p className="mt-1 text-sm text-slate-500">
              Scan or upload your Aadhaar, PAN, Passport, or Student ID to build your reusable profile.
            </p>
          </div>
          <div className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 group-hover:gap-2.5 transition-all">
            Manage ID Vault <ArrowRight className="h-4 w-4" />
          </div>
        </Link>

        <Link
          to="/fill-form"
          className="group flex flex-col justify-between rounded-2xl border border-indigo-200 bg-indigo-600 p-6 text-white shadow-sm transition hover:bg-indigo-700 hover:shadow-md"
        >
          <div>
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/15 text-white">
              <Sparkles className="h-6 w-6" />
            </div>
            <h2 className="mt-4 text-lg font-bold">2. Upload Form to Auto-Fill</h2>
            <p className="mt-1 text-sm text-indigo-100">
              Snap a photo or upload a blank form. DrishtiDoc maps your saved ID details onto every field.
            </p>
          </div>
          <div className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-white group-hover:gap-2.5 transition-all">
            Start Auto-Filling <ArrowRight className="h-4 w-4" />
          </div>
        </Link>
      </div>

      {/* Recent Auto-Filled Forms */}
      <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-lg font-bold text-slate-900">Recent Auto-Filled Forms</h2>
        {documents.length > 0 && (
          <div className="relative w-full sm:max-w-xs">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search forms..."
              className="w-full rounded-xl border border-slate-200 bg-white py-2 pr-4 pl-10 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
          </div>
        )}
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-16 text-slate-500">
          <Loader2 className="h-6 w-6 animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="mt-4 flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
          <FileText className="h-10 w-10 text-slate-300" />
          <h3 className="mt-3 text-sm font-semibold text-slate-900">
            {documents.length === 0 ? "No forms filled yet" : "No matching forms"}
          </h3>
          <p className="mt-1 max-w-sm text-xs text-slate-500">
            {documents.length === 0
              ? "Add an ID first, then upload any blank form to see DrishtiDoc auto-fill it."
              : "Try a different search term."}
          </p>
        </div>
      ) : (
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((doc) => {
            const autoCount = doc.fields.filter((f) => f.filled_from_id).length;
            return (
              <div
                key={doc._id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-indigo-200 hover:shadow-md"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="inline-flex items-center rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700">
                      {autoCount}/{doc.fields.length} auto-filled
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        doc.status === "confirmed"
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-amber-50 text-amber-700"
                      }`}
                    >
                      {doc.status === "confirmed" ? (
                        <CheckCircle2 className="h-3.5 w-3.5" />
                      ) : (
                        <Clock className="h-3.5 w-3.5" />
                      )}
                      {doc.status === "confirmed" ? "Confirmed" : "Draft"}
                    </span>
                  </div>

                  <h3 className="mt-3 truncate text-base font-semibold text-slate-900">
                    {doc.formTitle}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-sm text-slate-500">{doc.summary}</p>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3">
                  <span className="text-xs text-slate-400">
                    {new Date(doc.createdAt).toLocaleDateString()}
                  </span>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleDelete(doc._id)}
                      disabled={deletingId === doc._id}
                      className="rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                      aria-label="Delete form"
                    >
                      {deletingId === doc._id ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Trash2 className="h-4 w-4" />
                      )}
                    </button>
                    <Link
                      to={`/forms/${doc._id}`}
                      className="rounded-lg bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-indigo-600"
                    >
                      Review
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </main>
  );
}