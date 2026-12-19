import { QRCodeSVG } from "qrcode.react";
import { Copy, Check, X } from "lucide-react";
import { useState } from "react";

export default function TicketQRModal({ ticket, onClose, dark }) {
  const [copied, setCopied] = useState(false);
  if (!ticket) return null;

  const trackUrl = `${window.location.origin}/t/${ticket.id}?k=${ticket.secret_token}`;

  const copyLink = () => {
    navigator.clipboard.writeText(trackUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div
        className={`w-full max-w-sm rounded-2xl p-6 shadow-2xl border ${dark ? "bg-[#161920] border-white/10 text-white" : "bg-white border-slate-200 text-slate-900"}`}
      >
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-xs font-mono text-indigo-400">{ticket.id}</p>
            <h3 className="text-base font-semibold">Ticket QR Pass</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg opacity-60 hover:opacity-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex flex-col items-center rounded-xl bg-white p-5 mb-4">
          <QRCodeSVG value={trackUrl} size={184} level="M" />
          <p className="mt-3 text-xs font-medium text-slate-600">
            Scan to track live or send a treat
          </p>
        </div>

        <button
          onClick={copyLink}
          className="w-full flex items-center justify-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 py-2.5 text-sm font-medium text-white transition"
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
