import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { CreditCard, LogOut, Menu, Sparkles, X } from "lucide-react";
import { useAppContext } from "../context/AppContext";

export default function Navbar() {
  const { user, logoutUser } = useAppContext();
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logoutUser();
    setMenuOpen(false);
    navigate("/login");
  };

  const isActive = (path: string) =>
    location.pathname === path
      ? "text-indigo-600 font-semibold"
      : "text-slate-600 hover:text-slate-900";

  return (
    <nav className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2.5 text-lg font-bold text-slate-900">
          <img
            src="/favicon.png"
            alt="DrishtiDoc"
            className="h-9 w-9 rounded-lg object-cover"
          />
          <span>DrishtiDoc</span>
        </Link>

        {/* Desktop Nav */}
        {user && (
          <div className="hidden items-center gap-6 md:flex">
            <Link to="/" className={`text-sm transition ${isActive("/")}`}>
              Dashboard
            </Link>
            <Link
              to="/ids"
              className={`inline-flex items-center gap-1.5 text-sm transition ${isActive("/ids")}`}
            >
              <CreditCard className="h-4 w-4" />
              My IDs
            </Link>
            <Link
              to="/fill-form"
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-sm font-medium text-white transition hover:bg-indigo-700"
            >
              <Sparkles className="h-4 w-4" />
              Fill a Form
            </Link>
            <div className="flex items-center gap-3 border-l border-slate-200 pl-4">
              <span className="text-sm text-slate-600">{user.name}</span>
              <button
                onClick={handleLogout}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-sm text-slate-700 transition hover:bg-slate-100"
              >
                <LogOut className="h-4 w-4" />
                Logout
              </button>
            </div>
          </div>
        )}

        {/* Mobile Hamburger */}
        {user && (
          <button
            onClick={() => setMenuOpen((prev) => !prev)}
            className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 md:hidden"
            aria-label="Toggle menu"
          >
            {menuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        )}
      </div>

      {/* Mobile Dropdown */}
      {user && menuOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-4 md:hidden">
          <div className="flex flex-col gap-3">
            <div className="border-b border-slate-100 pb-2 text-sm text-slate-500">
              Signed in as <span className="font-medium text-slate-900">{user.name}</span>
            </div>
            <Link
              to="/"
              onClick={() => setMenuOpen(false)}
              className={`rounded-lg px-3 py-2.5 text-sm ${isActive("/")}`}
            >
              Dashboard
            </Link>
            <Link
              to="/ids"
              onClick={() => setMenuOpen(false)}
              className={`inline-flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm ${isActive("/ids")}`}
            >
              <CreditCard className="h-4 w-4" />
              My IDs
            </Link>
            <Link
              to="/fill-form"
              onClick={() => setMenuOpen(false)}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white"
            >
              <Sparkles className="h-4 w-4" />
              Fill a Form
            </Link>
            <button
              onClick={handleLogout}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700"
            >
              <LogOut className="h-4 w-4" />
              Logout
            </button>
          </div>
        </div>
      )}
    </nav>
  );
}