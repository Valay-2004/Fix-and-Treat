import { useState, useEffect } from "react";
import { Sun, Moon, Shield } from "lucide-react";
import RequesterPortal from "./pages/RequesterPortal";
import AdminDesk from "./pages/AdminDesk";

const THEME_KEY = "fix_and_treat_theme";

function getInitialDark() {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    return saved === null ? true : saved === "dark";
  } catch {
    return true;
  }
}

export default function App() {
  const [dark, setDark] = useState(getInitialDark);
  const path = window.location.pathname;
  const params = new URLSearchParams(window.location.search);

  useEffect(() => {
    try {
      localStorage.setItem(THEME_KEY, dark ? "dark" : "light");
    } catch {
      // ignore storage errors
    }
  }, [dark]);

  const isAdmin = path.startsWith("/admin");
  const qrMatch = path.match(/^\/t\/([^/]+)$/);
  const qrTrack = qrMatch
    ? { id: decodeURIComponent(qrMatch[1]), token: params.get("k") || "" }
    : null;

  return (
    <div
      className={`min-h-screen transition-colors ${dark ? "bg-[#0E1014] text-slate-100" : "bg-[#F7FAFE] text-slate-900"}`}
    >
      <header
        className={`border-b ${dark ? "border-white/10 bg-[#0E1014]/80" : "border-slate-200 bg-white/80"} backdrop-blur-md sticky top-0 z-30`}
      >
        <div className="mx-auto max-w-4xl px-4 h-14 flex items-center justify-between">
          <a
            href="/"
            className="font-semibold tracking-tight flex items-center gap-2"
          >
            <span className="h-2.5 w-2.5 rounded-full bg-indigo-500" />
            Fix & Treat
          </a>
          <div className="flex items-center gap-2">
            <a
              href={isAdmin ? "/" : "/admin"}
              className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs opacity-65 hover:opacity-100"
            >
              <Shield className="h-3.5 w-3.5" /> {isAdmin ? "Portal" : "Admin"}
            </a>
            <button
              type="button"
              onClick={() => setDark((d) => !d)}
              aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
              className="p-2 rounded-lg opacity-70 hover:opacity-100"
            >
              {dark ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>
      </header>

      {isAdmin ? (
        <AdminDesk dark={dark} />
      ) : (
        <RequesterPortal dark={dark} qrTrack={qrTrack} />
      )}
    </div>
  );
}
