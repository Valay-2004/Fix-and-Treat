import { Loader2, Sparkles } from "lucide-react";

export default function StatusPill({ status, dark = true }) {
  if (status === "open") {
    return (
      <span
        className={`inline-flex items-center gap-2 rounded-full bg-amber-500/15 px-2.5 py-1 text-xs font-medium ring-1 ring-amber-500/30 ${
          dark ? "text-amber-400" : "text-amber-700"
        }`}
      >
        <span className="relative flex h-2 w-2">
          <span className="animate-radar absolute inline-flex h-full w-full rounded-full bg-amber-400" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-amber-400" />
        </span>
        Open
      </span>
    );
  }
  if (status === "in_progress") {
    return (
      <span
        className={`relative inline-flex items-center gap-1.5 overflow-hidden rounded-full bg-indigo-500/15 px-2.5 py-1 text-xs font-medium ring-1 ring-indigo-500/30 ${
          dark ? "text-indigo-300" : "text-indigo-700"
        }`}
      >
        <span className="animate-shimmer pointer-events-none absolute inset-0" />
        <Loader2 className="relative h-3.5 w-3.5 animate-spin" />
        <span className="relative">In Progress</span>
      </span>
    );
  }
  if (status === "solved") {
    return (
      <span
        className={`inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-2.5 py-1 text-xs font-medium ring-1 ring-emerald-500/30 ${
          dark ? "text-emerald-400" : "text-emerald-700"
        }`}
      >
        <svg className="h-3.5 w-3.5" viewBox="0 0 16 16" fill="none">
          <path
            d="M3 8.5L6.5 12L13 4.5"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="animate-check"
          />
        </svg>
        Solved
      </span>
    );
  }
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full bg-amber-400/15 px-2.5 py-1 text-xs font-medium ring-1 ring-amber-400/30 ${
        dark ? "text-amber-300" : "text-amber-700"
      }`}
    >
      <Sparkles className="h-3.5 w-3.5" />
      Treated
    </span>
  );
}
