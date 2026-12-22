import { useCallback, useEffect, useState } from "react";
import {
  Lock,
  LogOut,
  QrCode,
  CheckCircle2,
  Play,
  RotateCcw,
  Star,
} from "lucide-react";
import { supabase } from "../lib/supabase";
import { TREATS, timeAgo } from "../lib/device";
import StatusPill from "../components/StatusPill";
import TicketQRModal from "../components/TicketQRModal";
import { TreatIcon } from "../components/TreatIcon";

export default function AdminDesk({ dark }) {
  const [session, setSession] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [creds, setCreds] = useState({ email: "", password: "" });
  const [authErr, setAuthErr] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);

  const [tab, setTab] = useState("desk"); // 'desk' | 'jar' | 'insights'
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionErr, setActionErr] = useState("");
  const [busyId, setBusyId] = useState("");
  const [filter, setFilter] = useState("all");
  const [qrTicket, setQrTicket] = useState(null);

  useEffect(() => {
    let active = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      setSession(data.session);
      setAuthLoading(false);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_e, s) => {
      setSession(s);
      setAuthLoading(false);
    });
    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  const loadAll = useCallback(async () => {
    const { data, error } = await supabase
      .from("tickets")
      .select("*")
      .order("created_at", { ascending: false });
    return { data, error };
  }, []);

  const refreshAll = useCallback(async () => {
    const { data, error } = await loadAll();
    if (error) {
      setActionErr(error.message);
    } else {
      setActionErr("");
      setTickets(data || []);
    }
    setLoading(false);
  }, [loadAll]);

  useEffect(() => {
    if (!session) return undefined;
    let active = true;

    loadAll().then(({ data, error }) => {
      if (!active) return;
      if (error) {
        setActionErr(error.message);
      } else {
        setActionErr("");
        setTickets(data || []);
      }
      setLoading(false);
    });

    const channel = supabase
      .channel("admin-tickets")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "tickets" },
        () => {
          if (active) refreshAll();
        },
      )
      .subscribe();

    return () => {
      active = false;
      supabase.removeChannel(channel);
    };
  }, [session, loadAll, refreshAll]);

  const login = async (e) => {
    e.preventDefault();
    if (loggingIn) return;
    setLoggingIn(true);
    setAuthErr("");
    const { error } = await supabase.auth.signInWithPassword(creds);
    if (error) setAuthErr(error.message);
    setLoggingIn(false);
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    setTickets([]);
    setFilter("all");
    setActionErr("");
    setLoading(true);
  };

  const updateStatus = async (ticket, status) => {
    if (busyId) return;
    setBusyId(ticket.id);
    setActionErr("");
    const patch = {
      status,
      ...(status === "solved" ? { solved_at: new Date().toISOString() } : {}),
    };
    const { error } = await supabase
      .from("tickets")
      .update(patch)
      .eq("id", ticket.id);

    if (error) {
      setActionErr(error.message);
      setBusyId("");
      return;
    }

    const { error: logErr } = await supabase
      .from("ticket_logs")
      .insert({ ticket_id: ticket.id, event: status, actor: "admin" });
    if (logErr) {
      console.error("Failed to write ticket_logs:", logErr.message);
    }

    setBusyId("");
    refreshAll();
  };

  const redeemTreat = async (ticket) => {
    if (busyId) return;
    setBusyId(ticket.id);
    setActionErr("");
    const { error } = await supabase
      .from("tickets")
      .update({ treat_redeemed: true })
      .eq("id", ticket.id);

    if (error) {
      setActionErr(error.message);
      setBusyId("");
      return;
    }

    const { error: logErr } = await supabase
      .from("ticket_logs")
      .insert({ ticket_id: ticket.id, event: "redeemed", actor: "admin" });
    if (logErr) {
      console.error("Failed to write ticket_logs:", logErr.message);
    }

    setBusyId("");
    refreshAll();
  };

  const card = dark
    ? "bg-[#15181E] border-white/10"
    : "bg-white border-slate-200";
  const input = dark
    ? "bg-black/30 border-white/10 text-white focus:border-indigo-500"
    : "bg-slate-50 border-slate-200 text-slate-900 focus:border-indigo-500";
  const subtleBtn = dark
    ? "bg-white/5 opacity-70 hover:opacity-100"
    : "bg-slate-100 text-slate-700 hover:bg-slate-200";

  if (authLoading) {
    return (
      <div className="mx-auto max-w-sm px-4 py-20 text-center text-sm opacity-50">
        Checking session...
      </div>
    );
  }

  if (!session) {
    return (
      <div className="mx-auto max-w-sm px-4 py-20">
        <form
          onSubmit={login}
          className={`rounded-2xl border p-6 space-y-4 ${card}`}
        >
          <div
            className={`flex items-center gap-2 ${dark ? "text-indigo-400" : "text-indigo-600"}`}
          >
            <Lock className="h-5 w-5" />
            <h2 className="font-semibold">Fixer Admin Login</h2>
          </div>
          {authErr && <p className="text-xs text-rose-500">{authErr}</p>}
          <input
            type="email"
            autoComplete="email"
            required
            placeholder="Admin Email"
            value={creds.email}
            onChange={(e) => setCreds({ ...creds, email: e.target.value })}
            className={`w-full rounded-xl border px-3 py-2.5 text-sm outline-none ${input}`}
          />
          <input
            type="password"
            autoComplete="current-password"
            required
            placeholder="Password"
            value={creds.password}
            onChange={(e) => setCreds({ ...creds, password: e.target.value })}
            className={`w-full rounded-xl border px-3 py-2.5 text-sm outline-none ${input}`}
          />
          <button
            type="submit"
            disabled={loggingIn}
            className="w-full rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 py-2.5 text-sm font-medium text-white transition"
          >
            {loggingIn ? "Unlocking..." : "Unlock Desk"}
          </button>
        </form>
      </div>
    );
  }

  const visible =
    filter === "all"
      ? tickets
      : filter === "solved"
        ? tickets.filter((t) => t.status === "solved" || t.status === "treated")
        : tickets.filter((t) => t.status === filter);

  const treats = tickets.filter(
    (t) => t.treat_choice && t.treat_choice !== "skipped",
  );

  const categoryEntries = Object.entries(
    tickets.reduce(
      (acc, t) => ({
        ...acc,
        [t.category]: (acc[t.category] || 0) + 1,
      }),
      {},
    ),
  ).sort((a, b) => b[1] - a[1]);

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 sm:py-8">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div
          className={`flex max-w-full overflow-x-auto gap-1 rounded-xl p-1 border ${dark ? "bg-black/20 border-white/10" : "bg-slate-100 border-slate-200"}`}
        >
          {["desk", "jar", "insights"].map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              className={`whitespace-nowrap px-3.5 py-1.5 rounded-lg text-xs font-medium capitalize transition ${tab === t ? "bg-indigo-600 text-white" : "opacity-65 hover:opacity-100"}`}
            >
              {t === "jar"
                ? `Treat Jar (${treats.filter((x) => !x.treat_redeemed).length})`
                : t}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={signOut}
          className="inline-flex shrink-0 items-center gap-1.5 text-xs opacity-60 hover:opacity-100"
        >
          <LogOut className="h-3.5 w-3.5" /> Sign Out
        </button>
      </div>

      {actionErr && (
        <div className="mb-4 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-500 break-words">
          {actionErr}
        </div>
      )}

      {tab === "desk" && (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
            {[
              { k: "all", label: "All", n: tickets.length },
              {
                k: "open",
                label: "Open",
                n: tickets.filter((t) => t.status === "open").length,
              },
              {
                k: "in_progress",
                label: "In Progress",
                n: tickets.filter((t) => t.status === "in_progress").length,
              },
              {
                k: "solved",
                label: "Solved",
                n: tickets.filter(
                  (t) => t.status === "solved" || t.status === "treated",
                ).length,
              },
            ].map((p) => (
              <button
                key={p.k}
                type="button"
                onClick={() => setFilter(p.k)}
                className={`rounded-2xl border p-3.5 text-left transition ${filter === p.k ? "border-indigo-500 bg-indigo-500/10" : card}`}
              >
                <p className="text-xs opacity-60">{p.label}</p>
                <p className="text-2xl font-semibold mt-0.5">{p.n}</p>
              </button>
            ))}
          </div>

          {loading ? (
            <p className="text-sm opacity-50 text-center py-12">
              Loading tickets...
            </p>
          ) : visible.length === 0 ? (
            <div className={`rounded-2xl border p-10 text-center ${card}`}>
              <p className="text-sm opacity-60">
                No tickets match this filter.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {visible.map((t) => (
                <div
                  key={t.id}
                  className={`rounded-2xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${card}`}
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs mb-1">
                      <span
                        className={`font-mono ${dark ? "text-indigo-400" : "text-indigo-600"}`}
                      >
                        {t.id}
                      </span>
                      <span className="opacity-60 break-words">
                        {t.requester_name} · {t.category} ·{" "}
                        {timeAgo(t.created_at)}
                      </span>
                    </div>
                    <p className="text-sm font-medium break-words">{t.title}</p>
                    {t.description && (
                      <p className="text-xs opacity-60 mt-0.5 break-words">
                        {t.description}
                      </p>
                    )}
                  </div>

                  <div
                    className={`flex flex-wrap items-center gap-2 shrink-0 pt-2.5 sm:pt-0 border-t sm:border-t-0 ${
                      dark ? "border-white/5" : "border-slate-100"
                    }`}
                  >
                    <StatusPill status={t.status} dark={dark} />
                    {t.status === "open" && (
                      <button
                        type="button"
                        disabled={busyId === t.id}
                        onClick={() => updateStatus(t, "in_progress")}
                        aria-label={`Start ticket ${t.id}`}
                        className={`p-2 rounded-lg bg-indigo-600/20 hover:bg-indigo-600/30 disabled:opacity-40 transition ${
                          dark ? "text-indigo-400" : "text-indigo-600"
                        }`}
                        title="Start"
                      >
                        <Play className="h-3.5 w-3.5" />
                      </button>
                    )}
                    {(t.status === "open" || t.status === "in_progress") && (
                      <button
                        type="button"
                        disabled={busyId === t.id}
                        onClick={() => updateStatus(t, "solved")}
                        aria-label={`Mark ticket ${t.id} solved`}
                        className={`p-2 rounded-lg bg-emerald-600/20 hover:bg-emerald-600/30 disabled:opacity-40 transition ${
                          dark ? "text-emerald-400" : "text-emerald-600"
                        }`}
                        title="Mark Solved"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                    {t.status === "solved" && (
                      <button
                        type="button"
                        disabled={busyId === t.id}
                        onClick={() => updateStatus(t, "open")}
                        aria-label={`Reopen ticket ${t.id}`}
                        className={`p-2 rounded-lg disabled:opacity-40 transition ${subtleBtn}`}
                        title="Reopen"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setQrTicket(t)}
                      aria-label={`Open handoff QR for ${t.id}`}
                      className={`p-2 rounded-lg transition ${subtleBtn}`}
                      title="Handoff QR"
                    >
                      <QrCode className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {tab === "jar" && (
        <>
          {treats.length === 0 ? (
            <div className={`rounded-2xl border p-10 text-center ${card}`}>
              <p className="text-sm opacity-60">
                No treats in the jar yet. Solved tickets with treats will appear
                here.
              </p>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 gap-3">
              {treats.map((t) => {
                const info = TREATS.find((x) => x.id === t.treat_choice);
                return (
                  <div
                    key={t.id}
                    className={`rounded-2xl border p-4 flex items-center justify-between gap-3 ${card}`}
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <div
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ring-1 ${
                          dark
                            ? "bg-amber-500/10 text-amber-400 ring-amber-500/20"
                            : "bg-amber-50 text-amber-600 ring-amber-200"
                        }`}
                      >
                        <TreatIcon id={t.treat_choice} className="h-5 w-5" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium break-words">
                          {info?.label || t.treat_choice}{" "}
                          <span className="text-xs font-normal opacity-50">
                            from {t.requester_name}
                          </span>
                        </p>
                        <p className="mt-0.5 flex flex-wrap items-center gap-x-1 gap-y-0.5 text-xs opacity-60 break-words">
                          <span className="inline-flex items-center gap-0.5 shrink-0">
                            {t.rating}
                            <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                          </span>
                          {t.thank_you_note && (
                            <span>· &ldquo;{t.thank_you_note}&rdquo;</span>
                          )}
                        </p>
                      </div>
                    </div>
                    {t.treat_redeemed ? (
                      <span
                        className={`animate-stamp shrink-0 text-[10px] font-bold tracking-wider uppercase border px-2 py-0.5 rounded ${
                          dark
                            ? "text-emerald-400 border-emerald-400/50"
                            : "text-emerald-700 border-emerald-500/50"
                        }`}
                      >
                        Redeemed
                      </span>
                    ) : (
                      <button
                        type="button"
                        disabled={busyId === t.id}
                        onClick={() => redeemTreat(t)}
                        className={`shrink-0 rounded-lg px-2.5 py-1.5 text-xs font-medium disabled:opacity-40 transition ${
                          dark
                            ? "bg-amber-500/20 text-amber-300 hover:bg-amber-500/30"
                            : "bg-amber-100 text-amber-800 hover:bg-amber-200"
                        }`}
                      >
                        Redeem
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {tab === "insights" && (
        <div className={`rounded-2xl border p-6 ${card}`}>
          <h3 className="text-sm font-semibold mb-4">Tickets by Category</h3>
          {categoryEntries.length === 0 ? (
            <p className="text-sm opacity-60">
              No ticket data yet to summarize.
            </p>
          ) : (
            <div className="space-y-3">
              {categoryEntries.map(([cat, count]) => (
                <div key={cat}>
                  <div className="flex justify-between gap-3 text-xs mb-1">
                    <span className="break-words">{cat}</span>
                    <span className="font-mono shrink-0">{count}</span>
                  </div>
                  <div
                    className={`h-2 rounded-full overflow-hidden ${dark ? "bg-white/10" : "bg-slate-200"}`}
                  >
                    <div
                      className="h-full bg-indigo-500 rounded-full transition-all duration-500"
                      style={{
                        width: `${(count / Math.max(tickets.length, 1)) * 100}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <TicketQRModal
        ticket={qrTicket}
        onClose={() => setQrTicket(null)}
        dark={dark}
      />
    </div>
  );
}
