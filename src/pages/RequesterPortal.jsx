import { useCallback, useEffect, useState } from "react";
import { Plus, QrCode, Gift, ArrowLeft, Star } from "lucide-react";
import { supabase } from "../lib/supabase";
import {
  getDeviceId,
  generateTicketId,
  generateSecretToken,
  CATEGORIES,
  timeAgo,
} from "../lib/device";
import StatusPill from "../components/StatusPill";
import TicketQRModal from "../components/TicketQRModal";
import RateTreatModal from "../components/RateTreatModal";

export default function RequesterPortal({ dark, qrTrack }) {
  const [deviceId] = useState(() => getDeviceId());
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [qrTicket, setQrTicket] = useState(null);
  const [rateTicket, setRateTicket] = useState(null);
  const [form, setForm] = useState({
    name: "",
    category: CATEGORIES[0],
    title: "",
    description: "",
    website: "",
  });
  const [error, setError] = useState("");

  const qrId = qrTrack?.id || "";
  const qrToken = qrTrack?.token || "";

  const loadTickets = useCallback(async () => {
    let query = supabase
      .from("tickets")
      .select("*")
      .order("created_at", { ascending: false });

    if (qrId) {
      query = query.eq("id", qrId).eq("secret_token", qrToken);
    } else {
      query = query.eq("device_id", deviceId);
    }

    const { data, error: err } = await query;
    return { data, err };
  }, [deviceId, qrId, qrToken]);

  const refreshTickets = useCallback(async () => {
    const { data, err } = await loadTickets();
    if (err) {
      setFetchError(err.message);
    } else {
      setFetchError("");
      setTickets(data || []);
    }
    setLoading(false);
  }, [loadTickets]);

  useEffect(() => {
    let active = true;

    loadTickets().then(({ data, err }) => {
      if (!active) return;
      if (err) {
        setFetchError(err.message);
      } else {
        setFetchError("");
        setTickets(data || []);
      }
      setLoading(false);
    });

    const channel = supabase
      .channel(`requester-tickets-${qrId || deviceId}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "tickets" },
        () => {
          if (active) refreshTickets();
        },
      )
      .subscribe();

    return () => {
      active = false;
      supabase.removeChannel(channel);
    };
  }, [deviceId, qrId, loadTickets, refreshTickets]);

  const toggleForm = () => {
    setError("");
    setShowForm((s) => !s);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.website || submitting) return; // honeypot + double-submit guard

    const cleanName = form.name.trim();
    const cleanTitle = form.title.trim();
    if (!cleanName || !cleanTitle) {
      return setError("Please enter your name and a short issue title.");
    }

    const activeCount = tickets.filter(
      (t) => t.status === "open" || t.status === "in_progress",
    ).length;
    if (activeCount >= 3) {
      return setError("Max 3 active tickets allowed at a time.");
    }

    setSubmitting(true);
    setError("");

    const newTicket = {
      id: generateTicketId(),
      device_id: deviceId,
      secret_token: generateSecretToken(),
      requester_name: cleanName,
      category: form.category,
      title: cleanTitle,
      description: form.description.trim(),
      status: "open",
    };

    const { data: inserted, error: err } = await supabase
      .from("tickets")
      .insert(newTicket)
      .select()
      .single();

    if (err) {
      setSubmitting(false);
      return setError(err.message);
    }

    const { error: logErr } = await supabase.from("ticket_logs").insert({
      ticket_id: newTicket.id,
      event: "created",
      actor: "requester",
    });
    if (logErr) {
      console.error("Failed to write ticket_logs:", logErr.message);
    }

    setForm({
      name: "",
      category: CATEGORIES[0],
      title: "",
      description: "",
      website: "",
    });
    setShowForm(false);
    setSubmitting(false);
    setQrTicket(inserted || newTicket);
    refreshTickets();
  };

  const handleRateSubmit = async (ticket, payload) => {
    const nextStatus =
      payload.treat_choice === "skipped" ? "solved" : "treated";

    const { data: updated, error: updateErr } = await supabase
      .from("tickets")
      .update({ ...payload, status: nextStatus })
      .eq("id", ticket.id)
      .eq("status", "solved")
      .is("rating", null)
      .select("id");

    if (updateErr) {
      throw new Error(updateErr.message);
    }
    if (!updated?.length) {
      throw new Error("This ticket was already rated or changed status.");
    }

    const { error: logErr } = await supabase.from("ticket_logs").insert({
      ticket_id: ticket.id,
      event: payload.treat_choice === "skipped" ? "treat_skipped" : "treated",
      actor: "requester",
    });
    if (logErr) {
      console.error("Failed to write ticket_logs:", logErr.message);
    }

    refreshTickets();
  };

  const card = dark
    ? "bg-[#15181E] border-white/10"
    : "bg-white border-slate-200";
  const input = dark
    ? "bg-black/30 border-white/10 text-white focus:border-indigo-500"
    : "bg-slate-50 border-slate-200 text-slate-900 focus:border-indigo-500";
  const accentText = dark ? "text-indigo-400" : "text-indigo-600";
  const errText = dark ? "text-rose-400" : "text-rose-600";

  return (
    <div className="mx-auto max-w-2xl px-4 py-6 sm:py-8">
      <div className="flex flex-wrap sm:flex-nowrap items-start sm:items-center justify-between gap-3 mb-6">
        <div className="min-w-0">
          {qrTrack && (
            <a
              href="/"
              className={`inline-flex items-center gap-1 text-xs mb-1 hover:underline ${accentText}`}
            >
              <ArrowLeft className="h-3.5 w-3.5" /> My Tickets
            </a>
          )}
          <h1 className="text-xl font-semibold break-words">
            {qrTrack ? `Tracking ${qrTrack.id}` : "Need IT Help?"}
          </h1>
          <p className="text-xs opacity-60">
            Raise a ticket, track live status, and send a treat when fixed.
          </p>
        </div>
        {!qrTrack && (
          <button
            type="button"
            onClick={toggleForm}
            className="inline-flex shrink-0 whitespace-nowrap items-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 active:scale-[0.98] px-3.5 py-2 text-sm font-medium text-white transition"
          >
            <Plus className="h-4 w-4" /> New Ticket
          </button>
        )}
      </div>

      {fetchError && (
        <div
          className={`mb-4 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-xs break-words ${errText}`}
        >
          {fetchError}
        </div>
      )}

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className={`rounded-2xl border p-4 sm:p-5 mb-6 space-y-3 ${card}`}
        >
          {error && <p className={`text-xs break-words ${errText}`}>{error}</p>}
          <input
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            className="hidden"
            value={form.website}
            onChange={(e) => setForm({ ...form, website: e.target.value })}
          />
          <div className="grid sm:grid-cols-2 gap-3">
            <input
              required
              placeholder="Your Name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className={`rounded-xl border px-3 py-2.5 text-sm outline-none ${input}`}
            />
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              style={{ colorScheme: dark ? "dark" : "light" }}
              className={`rounded-xl border px-3 py-2.5 text-sm outline-none ${input}`}
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <input
            required
            placeholder="Short issue title (e.g., Wi-Fi keeps dropping)"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className={`w-full rounded-xl border px-3 py-2.5 text-sm outline-none ${input}`}
          />
          <textarea
            rows={2}
            placeholder="Any quick details..."
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className={`w-full rounded-xl border px-3 py-2.5 text-sm outline-none ${input}`}
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => {
                setError("");
                setShowForm(false);
              }}
              className="px-3 py-2 text-xs opacity-70 hover:opacity-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-xl bg-indigo-600 hover:bg-indigo-500 active:scale-[0.98] disabled:opacity-50 px-4 py-2 text-sm font-medium text-white transition"
            >
              {submitting ? "Submitting..." : "Submit Ticket"}
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <p className="text-sm opacity-50 text-center py-12">
          Loading tickets...
        </p>
      ) : tickets.length === 0 ? (
        <div className={`rounded-2xl border p-10 text-center ${card}`}>
          <p className="text-sm opacity-60">
            {qrTrack
              ? "Ticket not found or invalid QR link."
              : "No tickets from this device yet."}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {tickets.map((t) => (
            <div
              key={t.id}
              className={`rounded-2xl border p-4 transition ${card}`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 mb-1">
                    <span className={`font-mono text-xs ${accentText}`}>
                      {t.id}
                    </span>
                    <span className="text-xs opacity-50 break-words">
                      · {t.category} · {timeAgo(t.created_at)}
                    </span>
                  </div>
                  <h3 className="font-medium text-sm break-words">{t.title}</h3>
                  {t.description && (
                    <p className="text-xs opacity-65 mt-1 break-words">
                      {t.description}
                    </p>
                  )}
                </div>
                <StatusPill status={t.status} dark={dark} />
              </div>

              <div
                className={`flex flex-wrap items-center justify-between gap-2 mt-4 pt-3 border-t ${
                  dark ? "border-white/5" : "border-slate-100"
                }`}
              >
                <button
                  type="button"
                  onClick={() => setQrTicket(t)}
                  className="inline-flex shrink-0 items-center gap-1.5 text-xs opacity-70 hover:opacity-100"
                >
                  <QrCode className="h-3.5 w-3.5" /> QR Pass
                </button>
                {t.status === "solved" && t.rating == null && (
                  <button
                    type="button"
                    onClick={() => setRateTicket(t)}
                    className="inline-flex shrink-0 whitespace-nowrap items-center gap-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 active:scale-[0.98] px-3 py-1.5 text-xs font-medium text-white transition"
                  >
                    <Gift className="h-3.5 w-3.5" /> Rate & Send Treat
                  </button>
                )}
                {t.rating != null && (
                  <span className="inline-flex shrink-0 items-center gap-1 text-xs opacity-60">
                    Rated {t.rating}
                    <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                    {t.treat_choice && t.treat_choice !== "skipped"
                      ? "· Treated"
                      : ""}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <TicketQRModal
        ticket={qrTicket}
        onClose={() => setQrTicket(null)}
        dark={dark}
      />
      <RateTreatModal
        ticket={rateTicket}
        onSubmit={handleRateSubmit}
        onClose={() => setRateTicket(null)}
        dark={dark}
      />
    </div>
  );
}
