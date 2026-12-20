"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useAuth } from "./AuthProvider";
import { Order } from "@/lib/orders";
import { REASONS, RSTATUS } from "@/lib/returns";

const IMG = ["image/jpeg", "image/png", "image/webp"], VID = ["video/mp4", "video/webm", "video/quicktime"];
export default function IssueCard({ order }: { order: Order }) {
  const { user, ready } = useAuth();
  const [rep, setRep] = useState<any | undefined>(undefined);
  const [reason, setReason] = useState("undisclosed_damage"); const [desc, setDesc] = useState("");
  const [photos, setPhotos] = useState<File[]>([]); const [video, setVideo] = useState<File | null>(null);
  const [msg, setMsg] = useState(""); const [busy, setBusy] = useState(false);
  useEffect(() => { if (!supabase || !user) { setRep(null); return; }
    supabase.from("return_requests").select("*").eq("order_ref", order.id).eq("buyer_id", user.id).maybeSingle().then(({ data }) => setRep(data)); }, [user, order.id]);

  const deliveredAt = order.events.find(e => e.step === 4)?.at;
  if (!deliveredAt || !ready) return null;
  const hoursLeft = 24 - (Date.now() - new Date(deliveredAt).getTime()) / 36e5;
  const box = "mt-6 rounded-2xl bg-cream p-4 text-sm";

  if (!supabase) return <div className={box}>Issue reporting needs Supabase to be connected.</div>;
  if (!user) return <div className={box}>Something wrong with your dress? <Link className="text-forest underline" href={`/login?next=${encodeURIComponent(`/orders/view?id=${order.id}`)}`}>Log in</Link> to report an issue.</div>;
  if (rep === undefined) return null;
  if (rep) { const s = RSTATUS[rep.status]; return (
    <div className={box} aria-live="polite"><p className="font-medium">Your issue report: {s.label}</p><p className="mt-1 text-ink/70">{s.desc}</p>
      {rep.admin_note && <p className="mt-2 rounded-xl bg-paper p-3">{rep.admin_note}</p>}<p className="mt-2 text-xs text-ink/50">Reason: {REASONS[rep.reason]}</p></div>); }

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setMsg("");
    if (desc.trim().length < 20) return setMsg("Explain the problem in at least 20 characters.");
    if (!photos.length) return setMsg("Add at least one photo of the problem.");
    if (photos.length > 5 || photos.some(p => !IMG.includes(p.type) || p.size > 5 * 1024 * 1024)) return setMsg("Use up to 5 photos (JPG, PNG or WebP, 5 MB each).");
    if (video && (!VID.includes(video.type) || video.size > 30 * 1024 * 1024)) return setMsg("Video must be MP4, WebM or MOV under 30 MB.");
    setBusy(true); const paths: string[] = [];
    for (const f of [...photos, ...(video ? [video] : [])]) {
      const path = `${user!.id}/${order.id}/${Date.now()}-${f.name.replace(/[^\w.]/g, "_")}`;
      const { error } = await supabase!.storage.from("complaint-evidence").upload(path, f, { contentType: f.type });
      if (error) { setBusy(false); return setMsg(`Upload failed: ${error.message}`); } paths.push(path); }
    const { data, error } = await supabase!.from("return_requests").insert({ order_ref: order.id, product_id: order.productId, product_title: order.title, order_total: order.total,
      buyer_id: user!.id, reason, description: desc.trim(), evidence_paths: paths, late: hoursLeft < 0 }).select().single();
    setBusy(false); if (error) return setMsg(error.message); setRep(data);
  }
  const inp = "w-full rounded-xl bg-paper px-3 py-2";
  return (
    <form onSubmit={submit} className={box}>
      <p className="font-medium">Report an issue</p>
      <p className="mt-1 text-ink/70">{hoursLeft > 0 ? `You have about ${Math.ceil(hoursLeft)} hours left in the 24-hour window.` : "The 24-hour window has passed. You can still report, and we review late reports individually. Your legal rights are not affected."}</p>
      <p className="mt-1 text-xs text-ink/60">Use this for a wrong item, undisclosed damage, major stains, size or material differences. Returns because you changed your mind may be restricted, but this never limits your legal remedies.</p>
      <label className="mt-3 block">Reason<select className={inp} value={reason} onChange={e => setReason(e.target.value)}>{Object.entries(REASONS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
      <label className="mt-3 block">What is wrong?<textarea rows={3} className={inp} value={desc} onChange={e => setDesc(e.target.value)} /></label>
      <label className="mt-3 block">Photos (1 to 5)<input type="file" multiple accept="image/jpeg,image/png,image/webp" className="block text-xs" onChange={e => setPhotos(Array.from(e.target.files ?? []))} /></label>
      <label className="mt-3 block">Video (optional)<input type="file" accept="video/mp4,video/webm,video/quicktime" className="block text-xs" onChange={e => setVideo(e.target.files?.[0] ?? null)} /></label>
      {msg && <p role="alert" className="mt-3 rounded-xl bg-blush p-3">{msg}</p>}
      <button disabled={busy} className="mt-4 rounded-full bg-forest px-5 py-2 text-cream disabled:opacity-60">{busy ? "Sending…" : "Submit report"}</button>
    </form>);
}
