import { useEffect, useState } from "react";
import {
  Lock,
  LogOut,
  QrCode,
  CheckCircle2,
  Play,
  RotateCcw,
} from "lucide-react";
import { supabase } from "../lib/supabase";
import { TREATS, timeAgo } from "../lib/device";
import StatusPill from "../components/StatusPill";
import TicketQRModal from "../components/TicketQRModal";

export default function AdminDesk({ dark }) {
  const [session, setSession] = useState(null);
  const [creds, setCreds] = useState({ email: "", password: "" });
  const [authErr, setAuthErr] = useState("");
  const [tab, setTab] = useState("desk"); // 'desk' | 'jar' | 'insights'
  const [tickets, setTickets] = useState([]);
  const [filter, setFilter] = useState("all");
  const [qrTicket, setQrTicket] = useState(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: listener } = supabase.auth.onAuthStateChange((_e, s) =>
      setSession(s),
    );
    return () => listener.subscription.unsubscribe();
  }, []);

  const fetchAll = async () => {
    const { data } = await supabase
      .from("tickets")
      .select("*")
      .order("created_at", { ascending: false });
    setTickets(data || []);
  };

  useEffect(() => {
    if (session) fetchAll();
  }, [session]);

  const login = async (e) => {
    e.preventDefault();
    const { error } = await supabase.auth.signInWithPassword(creds);
    if (error) setAuthErr(error.message);
  };

  const updateStatus = async (ticket, status) => {
    const patch = {
      status,
      ...(status === "solved" ? { solved_at: new Date().toISOString() } : {}),
    };
    await supabase.from("tickets").update(patch).eq("id", ticket.id);
    await supabase
      .from("ticket_logs")
      .insert({ ticket_id: ticket.id, event: status, actor: "admin" });
    fetchAll();
  };

  const redeemTreat = async (ticket) => {
    await supabase
      .from("tickets")
      .update({ treat_redeemed: true })
      .eq("id", ticket.id);
    await supabase
      .from("ticket_logs")
      .insert({ ticket_id: ticket.id, event: "redeemed", actor: "admin" });
    fetchAll();
  };

  const card = dark
    ? "bg-[#15181E] border-white/10"
    : "bg-white border-slate-200";
  const input = dark
    ? "bg-black/30 border-white/10 text-white"
    : "bg-slate-50 border-slate-200 text-slate-900";

  if (!session) {
    return (
      <div className="mx-auto max-w-sm px-4 py-20">
        <form
          onSubmit={login}
          className={`rounded-2xl border p-6 space-y-4 ${card}`}
        >
          <div className="flex items-center gap-2 text-indigo-400">
            <Lock className="h-5 w-5" />
            <h2 className="font-semibold">Fixer Admin Login</h2>
          </div>
          {authErr && <p className="text-xs text-rose-400">{authErr}</p>}
          <input
            type="email"
            required
            placeholder="Admin Email"
            value={creds.email}
            onChange={(e) => setCreds({ ...creds, email: e.target.value })}
            className={`w-full rounded-xl border px-3 py-2 text-sm outline-none ${input}`}
          />
          <input
            type="password"
            required
            placeholder="Password"
            value={creds.password}
            onChange={(e) => setCreds({ ...creds, password: e.target.value })}
            className={`w-full rounded-xl border px-3 py-2 text-sm outline-none ${input}`}
          />
          <button className="w-full rounded-xl bg-indigo-600 hover:bg-indigo-500 py-2.5 text-sm font-medium text-white">
            Unlock Desk
          </button>
        </form>
      </div>
    );
  }

  const visible =
    filter === "all" ? tickets : tickets.filter((t) => t.status === filter);
  const treats = tickets.filter(
    (t) => t.treat_choice && t.treat_choice !== "skipped",
  );

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div className="flex gap-1 rounded-xl bg-black/20 p-1 border border-white/10">
          {["desk", "jar", "insights"].map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium capitalize transition ${tab === t ? "bg-indigo-600 text-white" : "opacity-65 hover:opacity-100"}`}
            >
              {t === "jar"
                ? `Treat Jar (${treats.filter((x) => !x.treat_redeemed).length})`
                : t}
            </button>
          ))}
        </div>
        <button
          onClick={() => supabase.auth.signOut()}
          className="inline-flex items-center gap-1.5 text-xs opacity-60 hover:opacity-100"
        >
          <LogOut className="h-3.5 w-3.5" /> Sign Out
        </button>
      </div>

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
                onClick={() => setFilter(p.k)}
                className={`rounded-2xl border p-3.5 text-left transition ${filter === p.k ? "border-indigo-500 bg-indigo-500/10" : card}`}
              >
                <p className="text-xs opacity-60">{p.label}</p>
                <p className="text-2xl font-semibold mt-0.5">{p.n}</p>
              </button>
            ))}
          </div>

          <div className="space-y-2.5">
            {visible.map((t) => (
              <div
                key={t.id}
                className={`rounded-2xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${card}`}
              >
                <div>
                  <div className="flex items-center gap-2 text-xs mb-1">
                    <span className="font-mono text-indigo-400">{t.id}</span>
                    <span className="opacity-60">
                      {t.requester_name} · {t.category} ·{" "}
                      {timeAgo(t.created_at)}
                    </span>
                  </div>
                  <p className="text-sm font-medium">{t.title}</p>
                  {t.description && (
                    <p className="text-xs opacity-60 mt-0.5">{t.description}</p>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <StatusPill status={t.status} />
                  {t.status === "open" && (
                    <button
                      onClick={() => updateStatus(t, "in_progress")}
                      className="p-2 rounded-lg bg-indigo-600/20 text-indigo-400 hover:bg-indigo-600/30"
                      title="Start"
                    >
                      <Play className="h-3.5 w-3.5" />
                    </button>
                  )}
                  {(t.status === "open" || t.status === "in_progress") && (
                    <button
                      onClick={() => updateStatus(t, "solved")}
                      className="p-2 rounded-lg bg-emerald-600/20 text-emerald-400 hover:bg-emerald-600/30"
                      title="Mark Solved"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                  {t.status === "solved" && (
                    <button
                      onClick={() => updateStatus(t, "open")}
                      className="p-2 rounded-lg bg-white/5 opacity-60 hover:opacity-100"
                      title="Reopen"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                    </button>
                  )}
                  <button
                    onClick={() => setQrTicket(t)}
                    className="p-2 rounded-lg bg-white/5 opacity-60 hover:opacity-100"
                    title="Handoff QR"
                  >
                    <QrCode className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {tab === "jar" && (
        <div className="grid sm:grid-cols-2 gap-3">
          {treats.map((t) => {
            const info = TREATS.find((x) => x.id === t.treat_choice);
            return (
              <div
                key={t.id}
                className={`rounded-2xl border p-4 flex items-center justify-between ${card}`}
              >
                <div className="flex items-center gap-3">
                  <span className="text-3xl">{info?.emoji || "🎁"}</span>
                  <div>
                    <p className="text-sm font-medium">
                      {info?.label}{" "}
                      <span className="text-xs opacity-50">
                        from {t.requester_name}
                      </span>
                    </p>
                    <p className="text-xs opacity-60">
                      {t.rating}★{" "}
                      {t.thank_you_note ? `· "${t.thank_you_note}"` : ""}
                    </p>
                  </div>
                </div>
                {t.treat_redeemed ? (
                  <span className="animate-stamp text-[10px] font-bold tracking-wider uppercase text-emerald-400 border border-emerald-400/50 px-2 py-0.5 rounded">
                    Redeemed
                  </span>
                ) : (
                  <button
                    onClick={() => redeemTreat(t)}
                    className="rounded-lg bg-amber-500/20 text-amber-300 hover:bg-amber-500/30 px-2.5 py-1.5 text-xs font-medium"
                  >
                    Redeem
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}

      {tab === "insights" && (
        <div className={`rounded-2xl border p-6 ${card}`}>
          <h3 className="text-sm font-semibold mb-4">Tickets by Category</h3>
          <div className="space-y-3">
            {Object.entries(
              tickets.reduce(
                (acc, t) => ({
                  ...acc,
                  [t.category]: (acc[t.category] || 0) + 1,
                }),
                {},
              ),
            ).map(([cat, count]) => (
              <div key={cat}>
                <div className="flex justify-between text-xs mb-1">
                  <span>{cat}</span>
                  <span className="font-mono">{count}</span>
                </div>
                <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full bg-indigo-500 rounded-full"
                    style={{
                      width: `${(count / Math.max(tickets.length, 1)) * 100}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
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
