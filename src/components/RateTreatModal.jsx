import { useEffect, useRef, useState } from "react";
import { Star, X } from "lucide-react";
import { TREATS } from "../lib/device";

export default function RateTreatModal({ ticket, onSubmit, onClose, dark }) {
  const [rating, setRating] = useState(5);
  const [treat, setTreat] = useState("chai");
  const [note, setNote] = useState("");
  const [phase, setPhase] = useState("form"); // 'form' | 'sad' | 'celebrate'
  const [submitting, setSubmitting] = useState(false);
  const [err, setErr] = useState("");
  const timerRef = useRef(null);

  useEffect(() => {
    if (!ticket) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape" && !submitting) onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [ticket, submitting, onClose]);

  if (!ticket) return null;

  const handleConfirm = async (skipped = false) => {
    if (submitting) return;
    setSubmitting(true);
    setErr("");
    const choice = skipped ? "skipped" : treat;
    try {
      await onSubmit(ticket, {
        rating,
        treat_choice: choice,
        thank_you_note: note.trim(),
      });
      setPhase(skipped ? "sad" : "celebrate");
      timerRef.current = setTimeout(() => onClose(), skipped ? 3500 : 1800);
    } catch (e) {
      setErr(e?.message || "Could not save your rating. Please try again.");
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Rate and send a treat for ${ticket.id}`}
      onClick={() => {
        if (!submitting) onClose();
      }}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`w-full max-w-md rounded-2xl p-6 border shadow-2xl ${dark ? "bg-[#161920] border-white/10 text-white" : "bg-white border-slate-200 text-slate-900"}`}
      >
        {phase === "sad" ? (
          <div className="relative flex flex-col items-center py-8 text-center overflow-hidden">
            {[15, 35, 55, 75, 85].map((left, i) => (
              <span
                key={i}
                style={{ left: `${left}%`, animationDelay: `${i * 0.22}s` }}
                className="animate-rain absolute top-2 text-sky-400 text-xs"
              >
                💧
              </span>
            ))}
            <div className="animate-droop text-6xl mb-4">☕🥺</div>
            <h3 className="text-lg font-semibold">No treat this time...</h3>
            <p className="mt-1 text-sm opacity-70">
              My circuits will recover... eventually 💔
            </p>
            <p className="mt-4 text-xs font-mono opacity-40">
              Rating saved · Closing ticket...
            </p>
          </div>
        ) : phase === "celebrate" ? (
          <div className="flex flex-col items-center py-8 text-center">
            <div className="text-6xl mb-3 animate-bounce">
              {TREATS.find((t) => t.id === treat)?.emoji || "🎉"}
            </div>
            <h3 className="text-lg font-semibold text-emerald-500">
              Treat Added to the Jar!
            </h3>
            <p className="mt-1 text-sm opacity-70">
              Thanks for the {rating}★ rating and the fuel.
            </p>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-xs font-mono text-emerald-500">
                  {ticket.id} · SOLVED
                </p>
                <h3 className="text-base font-semibold">Rate & Send a Treat</h3>
              </div>
              <button
                type="button"
                onClick={onClose}
                disabled={submitting}
                aria-label="Close rating modal"
                className="p-1.5 rounded-lg opacity-60 hover:opacity-100 disabled:opacity-30"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {err && <p className="text-xs text-rose-500 mb-3">{err}</p>}

            <div className="flex justify-center gap-2 my-4">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setRating(n)}
                  aria-label={`Rate ${n} star${n > 1 ? "s" : ""}`}
                  className="p-1 transition-transform hover:scale-110"
                >
                  <Star
                    className={`h-7 w-7 ${n <= rating ? "fill-amber-400 text-amber-400" : "opacity-25"}`}
                  />
                </button>
              ))}
            </div>

            <div className="grid grid-cols-3 gap-2 mb-4">
              {TREATS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTreat(t.id)}
                  className={`flex flex-col items-center rounded-xl p-2.5 text-xs border transition ${
                    treat === t.id
                      ? "border-indigo-500 bg-indigo-500/15 font-semibold"
                      : dark
                        ? "border-white/10 hover:bg-white/5"
                        : "border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  <span className="text-2xl mb-1">{t.emoji}</span>
                  <span>{t.label}</span>
                </button>
              ))}
            </div>

            <input
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Optional thank-you note..."
              className={`w-full rounded-xl px-3 py-2 text-sm mb-4 border outline-none ${dark ? "bg-black/30 border-white/10 focus:border-indigo-500" : "bg-slate-50 border-slate-200 focus:border-indigo-500"}`}
            />

            <button
              type="button"
              disabled={submitting}
              onClick={() => handleConfirm(false)}
              className="w-full rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 py-2.5 text-sm font-medium text-white transition"
            >
              {submitting ? "Sending..." : "Send Rating & Treat"}
            </button>
            <button
              type="button"
              disabled={submitting}
              onClick={() => handleConfirm(true)}
              className="w-full mt-2 py-2 text-xs opacity-60 hover:opacity-100 disabled:opacity-30 transition"
            >
              Skip treat this time (rate only)
            </button>
          </>
        )}
      </div>
    </div>
  );
}
