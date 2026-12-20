"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/components/AuthProvider";
import { inr } from "@/lib/orders";
import { REASONS, RSTATUS, isVideo } from "@/lib/returns";

export default function Admin() {
  const { user, ready } = useAuth();
  const [ok, setOk] = useState<boolean | null>(null); const [tab, setTab] = useState<"listings" | "reports">("listings");
  useEffect(() => { if (!supabase || !user) return setOk(false);
    supabase.from("admins").select("user_id").eq("user_id", user.id).maybeSingle().then(({ data }) => setOk(!!data)); }, [user]);
  if (!ready || (user && ok === null)) return <main className="p-10">Loading…</main>;
  if (!ok) return <main className="mx-auto max-w-xl p-10"><h1 className="font-serif text-3xl text-forest">Admin only</h1><p className="mt-2">Log in with an admin account. <Link href="/login?next=/admin" className="text-forest underline">Log in</Link></p></main>;
  const log = (action: string, type: string, id: string, note?: string) => supabase!.from("admin_actions").insert({ admin_id: user!.id, action, target_type: type, target_id: id, note: note ?? null });
  return (
    <main className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="font-serif text-4xl text-forest">Admin</h1>
      <div className="mt-4 flex gap-2">{(["listings", "reports"] as const).map(t => <button key={t} onClick={() => setTab(t)} className={`rounded-full px-5 py-2 text-sm ${tab === t ? "bg-forest text-cream" : "bg-paper"}`}>{t === "listings" ? "Listings to review" : "Issue reports"}</button>)}</div>
      {tab === "listings" ? <Listings log={log} /> : <Reports log={log} />}
    </main>);
}
type Log = (a: string, t: string, id: string, n?: string) => any;

function Listings({ log }: { log: Log }) {
  const [rows, setRows] = useState<any[] | null>(null); const [notes, setNotes] = useState<Record<string, string>>({}); const [err, setErr] = useState("");
  const load = useCallback(async () => { const { data } = await supabase!.from("products").select("*").eq("status", "pending").order("created_at"); setRows(data ?? []); }, []);
  useEffect(() => { load(); }, [load]);
  async function decide(r: any, status: "active" | "rejected") {
    const note = (notes[r.id] ?? "").trim(); setErr("");
    if (status === "rejected" && note.length < 5) return setErr("Tell the seller what to fix (at least 5 characters).");
    const { error } = await supabase!.from("products").update({ status, review_note: status === "rejected" ? note : null }).eq("id", r.id);
    if (error) return setErr(error.message); await log(status === "active" ? "approve_listing" : "send_back_listing", "product", r.id, note); load();
  }
  return (<section className="mt-6 space-y-6">{err && <p role="alert" className="rounded-xl bg-blush p-3 text-sm">{err}</p>}
    {rows && !rows.length && <p className="rounded-3xl bg-paper p-8 text-center">Nothing waiting for review.</p>}
    {rows?.map(r => (<article key={r.id} className="rounded-3xl bg-paper p-5 shadow-soft">
      <h2 className="font-serif text-xl">{r.title}</h2><p className="text-sm text-ink/60">{r.brand} · {r.category} · Size {r.size} · Grade {r.grade} · Worn {r.times_worn}× · {inr(r.price)} · by {r.seller_name}</p>
      <p className="mt-2 text-sm"><b>Seller’s defect disclosure:</b> {r.defects || "None stated"}</p>
      <div className="mt-3 flex gap-2 overflow-x-auto">{(r.image_urls as string[]).map(u => <a key={u} href={u} target="_blank" rel="noreferrer"><img src={u} alt="" className="h-32 w-24 rounded-xl object-cover" /></a>)}</div>
      {r.video_url && <video src={r.video_url} controls preload="metadata" className="mt-3 max-h-60 rounded-xl" />}
      <textarea placeholder="Note to seller (required to send back)" className="mt-3 w-full rounded-xl bg-cream p-3 text-sm" rows={2} value={notes[r.id] ?? ""} onChange={e => setNotes({ ...notes, [r.id]: e.target.value })} />
      <div className="mt-3 flex gap-2"><button onClick={() => decide(r, "active")} className="rounded-full bg-forest px-5 py-2 text-sm text-cream">Approve</button>
        <button onClick={() => decide(r, "rejected")} className="rounded-full border border-forest px-5 py-2 text-sm text-forest">Send back with note</button></div></article>))}</section>);
}

function Reports({ log }: { log: Log }) {
  const [rows, setRows] = useState<any[] | null>(null); const [urls, setUrls] = useState<Record<string, { u: string; p: string }[]>>({});
  const [notes, setNotes] = useState<Record<string, string>>({}); const [err, setErr] = useState("");
  const load = useCallback(async () => {
    const { data } = await supabase!.from("return_requests").select("*").order("created_at", { ascending: false }); setRows(data ?? []);
    const m: typeof urls = {};
    for (const r of data ?? []) if (r.evidence_paths.length) { const { data: s } = await supabase!.storage.from("complaint-evidence").createSignedUrls(r.evidence_paths, 3600); m[r.id] = (s ?? []).map((x, i) => ({ u: x.signedUrl, p: r.evidence_paths[i] })); }
    setUrls(m); }, []);
  useEffect(() => { load(); }, [load]);
  async function act(r: any, status: string) {
    const note = (notes[r.id] ?? "").trim(); setErr("");
    if (status === "rejected" && note.length < 5) return setErr("Give the buyer a clear reason for rejecting (at least 5 characters).");
    const { error } = await supabase!.from("return_requests").update({ status, admin_note: note || r.admin_note, updated_at: new Date().toISOString() }).eq("id", r.id);
    if (error) return setErr(error.message); await log(`report_${status}`, "return_request", r.id, note); load();
  }
  const next: Record<string, [string, string][]> = { submitted: [["approved", "Approve return"], ["rejected", "Reject with reason"]], approved: [["received", "Mark received and inspected"]], received: [["refunded", "Mark refunded"]] };
  return (<section className="mt-6 space-y-6">{err && <p role="alert" className="rounded-xl bg-blush p-3 text-sm">{err}</p>}
    {rows && !rows.length && <p className="rounded-3xl bg-paper p-8 text-center">No issue reports yet.</p>}
    {rows?.map(r => (<article key={r.id} className="rounded-3xl bg-paper p-5 shadow-soft">
      <div className="flex flex-wrap justify-between gap-2"><h2 className="font-serif text-xl">{r.product_title}</h2><span className="rounded-full bg-sage px-3 py-1 text-xs">{RSTATUS[r.status].label}{r.late ? " · late report" : ""}</span></div>
      <p className="text-sm text-ink/60">Order {r.order_ref} · {r.order_total ? inr(r.order_total) : ""} · {REASONS[r.reason]} · {r.product_id && <Link className="text-forest underline" href={`/product?id=${encodeURIComponent(r.product_id)}`}>View original listing</Link>}</p>
      <p className="mt-2 text-sm">{r.description}</p>
      <div className="mt-3 flex flex-wrap gap-2">{urls[r.id]?.map(x => isVideo(x.p) ? <video key={x.p} src={x.u} controls className="h-32 rounded-xl" /> : <a key={x.p} href={x.u} target="_blank" rel="noreferrer"><img src={x.u} alt="Buyer evidence" className="h-32 rounded-xl object-cover" /></a>)}</div>
      {r.admin_note && <p className="mt-2 rounded-xl bg-cream p-3 text-sm">Note: {r.admin_note}</p>}
      {next[r.status] && <><textarea placeholder="Note to buyer" className="mt-3 w-full rounded-xl bg-cream p-3 text-sm" rows={2} value={notes[r.id] ?? ""} onChange={e => setNotes({ ...notes, [r.id]: e.target.value })} />
        <div className="mt-3 flex flex-wrap gap-2">{next[r.status].map(([s, l]) => <button key={s} onClick={() => act(r, s)} className="rounded-full border border-forest px-4 py-2 text-sm text-forest hover:bg-sage">{l}</button>)}</div></>}
      {r.status === "received" && <p className="mt-2 text-xs text-ink/50">The actual refund is sent through Razorpay in the payments stage. This marks it as done.</p>}</article>))}</section>);
}
