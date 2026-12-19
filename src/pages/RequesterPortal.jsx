import { useEffect, useState } from "react";
import { Plus, QrCode, Gift, ArrowLeft } from "lucide-react";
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
  const deviceId = getDeviceId();
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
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

  const fetchTickets = async () => {
    setLoading(true);
    let query = supabase
      .from("tickets")
      .select("*")
      .order("created_at", { ascending: false });
    if (qrTrack) {
      query = query.eq("id", qrTrack.id).eq("secret_token", qrTrack.token);
    } else {
      query = query.eq("device_id", deviceId);
    }
    const { data } = await query;
    setTickets(data || []);
    setLoading(false);
  };

  useEffect(() => {
    fetchTickets();
  }, [qrTrack?.id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.website) return; // honeypot
    const activeCount = tickets.filter(
      (t) => t.status === "open" || t.status === "in_progress",
    ).length;
    if (activeCount >= 3)
      return setError("Max 3 active tickets allowed at a time.");

    const newTicket = {
      id: generateTicketId(),
      device_id: deviceId,
      secret_token: generateSecretToken(),
      requester_name: form.name.trim(),
      category: form.category,
      title: form.title.trim(),
      description: form.description.trim(),
      status: "open",
    };

    const { error: err } = await supabase.from("tickets").insert(newTicket);
    if (err) return setError(err.message);

    await supabase
      .from("ticket_logs")
      .insert({
        ticket_id: newTicket.id,
        event: "created",
        actor: "requester",
      });
    setForm({
      name: "",
      category: CATEGORIES[0],
      title: "",
      description: "",
      website: "",
    });
    setShowForm(false);
    setError("");
    setQrTicket(newTicket);
    fetchTickets();
  };

  const handleRateSubmit = async (ticket, payload) => {
    const nextStatus =
      payload.treat_choice === "skipped" ? "solved" : "treated";
    await supabase
      .from("tickets")
      .update({ ...payload, status: nextStatus })
      .eq("id", ticket.id);
    await supabase.from("ticket_logs").insert({
      ticket_id: ticket.id,
      event: payload.treat_choice === "skipped" ? "treat_skipped" : "treated",
      actor: "requester",
    });
    fetchTickets();
  };

  const card = dark
    ? "bg-[#15181E] border-white/10"
    : "bg-white border-slate-200";
  const input = dark
    ? "bg-black/30 border-white/10 text-white"
    : "bg-slate-50 border-slate-200 text-slate-900";

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          {qrTrack && (
            <a
              href="/"
              className="inline-flex items-center gap-1 text-xs text-indigo-400 mb-1 hover:underline"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> My Tickets
            </a>
          )}
          <h1 className="text-xl font-semibold">
            {qrTrack ? `Tracking ${qrTrack.id}` : "Need IT Help?"}
          </h1>
          <p className="text-xs opacity-60">
            Raise a ticket, track live status, and send a treat when fixed.
          </p>
        </div>
        {!qrTrack && (
          <button
            onClick={() => setShowForm(!showForm)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 px-3.5 py-2 text-sm font-medium text-white transition"
          >
            <Plus className="h-4 w-4" /> New Ticket
          </button>
        )}
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className={`rounded-2xl border p-5 mb-6 space-y-3 ${card}`}
        >
          {error && <p className="text-xs text-rose-400">{error}</p>}
          <input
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
              className={`rounded-xl border px-3 py-2 text-sm outline-none ${input}`}
            />
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className={`rounded-xl border px-3 py-2 text-sm outline-none ${input}`}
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
            className={`w-full rounded-xl border px-3 py-2 text-sm outline-none ${input}`}
          />
          <textarea
            rows={2}
            placeholder="Any quick details..."
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className={`w-full rounded-xl border px-3 py-2 text-sm outline-none ${input}`}
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="px-3 py-2 text-xs opacity-70"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-indigo-600 hover:bg-indigo-500 px-4 py-2 text-sm font-medium text-white"
            >
              Submit Ticket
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
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-mono text-xs text-indigo-400">
                      {t.id}
                    </span>
                    <span className="text-xs opacity-40">
                      · {t.category} · {timeAgo(t.created_at)}
                    </span>
                  </div>
                  <h3 className="font-medium text-sm">{t.title}</h3>
                  {t.description && (
                    <p className="text-xs opacity-60 mt-1">{t.description}</p>
                  )}
                </div>
                <StatusPill status={t.status} />
              </div>

              <div className="flex items-center justify-between mt-4 pt-3 border-t border-white/5">
                <button
                  onClick={() => setQrTicket(t)}
                  className="inline-flex items-center gap-1.5 text-xs opacity-70 hover:opacity-100"
                >
                  <QrCode className="h-3.5 w-3.5" /> QR Pass
                </button>
                {t.status === "solved" && !t.rating && (
                  <button
                    onClick={() => setRateTicket(t)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 px-3 py-1.5 text-xs font-medium text-white"
                  >
                    <Gift className="h-3.5 w-3.5" /> Rate & Send Treat
                  </button>
                )}
                {t.rating && (
                  <span className="text-xs opacity-60">
                    Rated {t.rating}★{" "}
                    {t.treat_choice !== "skipped" ? `· Treated` : ""}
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
