import { useEffect, useRef, useState } from "react";
import { Star, X } from "lucide-react";
import { TREATS } from "../lib/device";
import { RainDropSvg, SadCupSvg, TreatIcon } from "./TreatIcon";

const CONFETTI = [
  { tx: "-74px", ty: "-62px", rot: "-45deg", color: "#818CF8" },
  { tx: "74px", ty: "-62px", rot: "55deg", color: "#34D399" },
  { tx: "-90px", ty: "-8px", rot: "-80deg", color: "#FBBF24" },
  { tx: "90px", ty: "-8px", rot: "80deg", color: "#F472B6" },
  { tx: "-52px", ty: "-88px", rot: "-30deg", color: "#38BDF8" },
  { tx: "52px", ty: "-88px", rot: "40deg", color: "#FBBF24" },
  { tx: "-40px", ty: "46px", rot: "-60deg", color: "#34D399" },
  { tx: "44px", ty: "46px", rot: "60deg", color: "#818CF8" },
];

export default function RateTreatModal({ ticket, onSubmit, onClose, dark }) {
  const defaultTreat = TREATS[0]?.id || "chai";
  const [rating, setRating] = useState(5);
  const [treat, setTreat] = useState(defaultTreat);
  const [note, setNote] = useState("");
  const [phase, setPhase] = useState("form"); // 'form' | 'sad' | 'celebrate'
  const [submitting, setSubmitting] = useState(false);
  const [err, setErr] = useState("");
  const timerRef = useRef(null);
  const ticketId = ticket?.id;

  useEffect(() => {
    if (ticketId) {
      setRating(5);
      setTreat(TREATS[0]?.id || "chai");
      setNote("");
      setPhase("form");
      setSubmitting(false);
      setErr("");
    }
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [ticketId]);

  useEffect(() => {
    if (!ticketId) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape" && !submitting) onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [ticketId, submitting, onClose]);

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
      timerRef.current = setTimeout(() => onClose(), skipped ? 3500 : 2000);
    } catch (e) {
      setErr(e?.message || "Could not save your rating. Please try again.");
      setSubmitting(false);
    }
  };

  const successText = dark ? "text-emerald-400" : "text-emerald-600";
  const errText = dark ? "text-rose-400" : "text-rose-600";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Rate and send a treat for ${ticket.id}`}
      onClick={() => {
        if (!submitting) onClose();
      }}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 p-0 sm:p-4 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`animate-modal-in w-full sm:max-w-md max-h-[90dvh] overflow-y-auto rounded-t-3xl sm:rounded-2xl p-5 sm:p-6 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:pb-6 border-t sm:border shadow-2xl ${
          dark
            ? "bg-[#161920] border-white/10 text-white"
            : "bg-white border-slate-200 text-slate-900"
        }`}
      >
        <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-current opacity-15 sm:hidden" />

        {phase === "sad" ? (
          <div className="relative flex flex-col items-center py-8 text-center overflow-hidden">
            {[10, 24, 42, 60, 76, 88].map((left, i) => (
              <span
                key={i}
                style={{ left: `${left}%`, animationDelay: `${i * 0.25}s` }}
                className="animate-rain pointer-events-none absolute top-0 text-sky-400"
              >
                <RainDropSvg className="h-3.5 w-2.5" />
              </span>
            ))}
            <div
              className={`animate-droop mb-3 ${dark ? "text-slate-300" : "text-slate-600"}`}
            >
              <SadCupSvg className="h-28 w-28" />
            </div>
            <h3 className="text-lg font-semibold">No treat this time...</h3>
            <p className="mt-1 text-sm opacity-70">
              My circuits will recover... eventually.
            </p>
            <div className="mt-6 h-1 w-40 overflow-hidden rounded-full bg-current/10">
              <div className="animate-shrink-sad h-full w-full bg-sky-400/70" />
            </div>
            <p className="mt-2.5 text-[11px] font-mono opacity-40">
              Rating saved · Closing ticket...
            </p>
          </div>
        ) : phase === "celebrate" ? (
          <div className="relative flex flex-col items-center py-8 text-center overflow-hidden">
            <div className="relative flex h-24 w-24 items-center justify-center mb-3">
              <span className="animate-ring-burst absolute inset-2 rounded-full border-2 border-emerald-400/70" />
              {CONFETTI.map((c, i) => (
                <span
                  key={i}
                  style={{
                    "--tx": c.tx,
                    "--ty": c.ty,
                    "--rot": c.rot,
                    backgroundColor: c.color,
                  }}
                  className="animate-confetti pointer-events-none absolute h-2.5 w-2.5 rounded-sm"
                />
              ))}
              <div
                className={`animate-treat-pop flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-500/15 ring-1 ring-emerald-500/30 ${successText}`}
              >
                <TreatIcon id={treat} className="h-8 w-8" />
              </div>
            </div>
            <h3 className={`text-lg font-semibold ${successText}`}>
              Treat Added to the Jar!
            </h3>
            <p className="mt-1 inline-flex items-center gap-1 text-sm opacity-70">
              Thanks for the {rating}
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
              rating and the fuel.
            </p>
            <div className="mt-6 h-1 w-36 overflow-hidden rounded-full bg-current/10">
              <div className="animate-shrink-yay h-full w-full bg-emerald-400" />
            </div>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className={`text-xs font-mono ${successText}`}>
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

            {err && (
              <p className={`text-xs mb-3 break-words ${errText}`}>{err}</p>
            )}

            <div className="flex justify-center gap-1.5 sm:gap-2 my-3 sm:my-4">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setRating(n)}
                  aria-label={`Rate ${n} star${n > 1 ? "s" : ""}`}
                  className="p-1.5 transition-transform active:scale-90 hover:scale-110"
                >
                  <Star
                    className={`h-7 w-7 transition-colors ${
                      n <= rating
                        ? "fill-amber-400 text-amber-400"
                        : "opacity-25"
                    }`}
                  />
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mb-4">
              {TREATS.map((t) => {
                const active = treat === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTreat(t.id)}
                    className={`flex flex-col items-center justify-center gap-2 rounded-xl p-3 text-center text-xs border transition-all active:scale-95 ${
                      active
                        ? `border-indigo-500 bg-indigo-500/15 font-semibold ring-1 ring-indigo-500/40 scale-[1.02] ${
                            dark ? "text-indigo-400" : "text-indigo-600"
                          }`
                        : dark
                          ? "border-white/10 hover:bg-white/5 text-slate-300"
                          : "border-slate-200 hover:bg-slate-50 text-slate-700"
                    }`}
                  >
                    <TreatIcon id={t.id} className="h-6 w-6" />
                    <span className="leading-tight">{t.label}</span>
                  </button>
                );
              })}
            </div>

            <input
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Optional thank-you note..."
              className={`w-full rounded-xl px-3 py-2.5 text-sm mb-4 border outline-none ${
                dark
                  ? "bg-black/30 border-white/10 focus:border-indigo-500"
                  : "bg-slate-50 border-slate-200 focus:border-indigo-500"
              }`}
            />

            <button
              type="button"
              disabled={submitting}
              onClick={() => handleConfirm(false)}
              className="w-full rounded-xl bg-indigo-600 hover:bg-indigo-500 active:scale-[0.99] disabled:opacity-50 py-2.5 text-sm font-medium text-white transition"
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
