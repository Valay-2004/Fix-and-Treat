import { QRCodeSVG } from "qrcode.react";
import { Copy, Check, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

export default function TicketQRModal({ ticket, onClose, dark }) {
  const [copied, setCopied] = useState(false);
  const [copyErr, setCopyErr] = useState(false);
  const timerRef = useRef(null);
  const ticketId = ticket?.id;

  useEffect(() => {
    setCopied(false);
    setCopyErr(false);
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [ticketId]);

  useEffect(() => {
    if (!ticketId) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [ticketId, onClose]);

  if (!ticket) return null;

  const trackUrl = `${window.location.origin}/t/${ticket.id}?k=${ticket.secret_token}`;

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(trackUrl);
      setCopyErr(false);
      setCopied(true);
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopyErr(true);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Ticket QR Pass for ${ticket.id}`}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 p-0 sm:p-4 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`animate-modal-in w-full sm:max-w-sm max-h-[90dvh] overflow-y-auto rounded-t-3xl sm:rounded-2xl p-5 sm:p-6 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:pb-6 shadow-2xl border-t sm:border ${
          dark
            ? "bg-[#161920] border-white/10 text-white"
            : "bg-white border-slate-200 text-slate-900"
        }`}
      >
        <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-current opacity-15 sm:hidden" />

        <div className="flex items-center justify-between mb-4">
          <div className="min-w-0">
            <p
              className={`text-xs font-mono ${dark ? "text-indigo-400" : "text-indigo-600"}`}
            >
              {ticket.id}
            </p>
            <h3 className="text-base font-semibold">Ticket QR Pass</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close QR modal"
            className="p-1.5 rounded-lg opacity-60 hover:opacity-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex flex-col items-center rounded-xl bg-white p-5 mb-4 border border-slate-100">
          <QRCodeSVG
            value={trackUrl}
            size={184}
            level="M"
            className="max-w-full h-auto"
          />
          <p className="mt-3 text-xs font-medium text-slate-600 text-center">
            Scan to track live or send a treat
          </p>
        </div>

        {copyErr && (
          <p
            className={`text-xs mb-2 text-center ${dark ? "text-rose-400" : "text-rose-600"}`}
          >
            Clipboard access blocked. Copy from address bar after opening link.
          </p>
        )}

        <button
          type="button"
          onClick={copyLink}
          className="w-full flex items-center justify-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 active:scale-[0.99] py-2.5 text-sm font-medium text-white transition"
        >
          {copied ? (
            <>
              <Check className="h-4 w-4" /> Link Copied
            </>
          ) : (
            <>
              <Copy className="h-4 w-4" /> Copy Tracking Link
            </>
          )}
        </button>
      </div>
    </div>
  );
}
