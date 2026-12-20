"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/components/AuthProvider";
import { inr } from "@/lib/orders";

interface Row { id: string; title: string; price: number; status: string; created_at: string; image_urls: string[]; review_note: string | null }
export default function Seller() {
  const { user, profile, ready } = useAuth();
  const [rows, setRows] = useState<Row[] | null>(null);
  const load = useCallback(async () => {
    if (!supabase || !user) return;
    const { data } = await supabase.from("products").select("id,title,price,status,created_at,image_urls,review_note").eq("seller_id", user.id).neq("status", "removed").order("created_at", { ascending: false });
    setRows((data as Row[]) ?? []);
  }, [user]);
  useEffect(() => { if (profile?.is_seller) load(); }, [profile, load]);
  async function setStatus(id: string, status: string) { await supabase!.from("products").update({ status }).eq("id", id); load(); }

  if (!ready) return <main className="p-10">Loading…</main>;
  if (!supabase) return <main className="mx-auto max-w-xl p-10"><h1 className="font-serif text-3xl text-forest">Connect Supabase to start selling</h1><p className="mt-3">Add your keys to <code>.env.local</code> and run the SQL files in <code>supabase/</code>. Steps are in the README.</p></main>;
  if (!user || !profile?.is_seller) return (
    <main className="mx-auto max-w-2xl px-4 py-16">
      <h1 className="font-serif text-5xl text-forest">Sell your dress on REWEAR</h1>
      <p className="mt-4 text-lg text-ink/75">Free to list. Upload photos and a short video, and buyers across India can find your dress.</p>
      <div className="mt-8 flex flex-wrap gap-3">
        {!user && <Link href="/login?mode=up&next=/seller/register" className="rounded-full bg-forest px-6 py-3 text-cream hover:bg-forest-dark">Create seller account</Link>}
        {!user && <Link href="/login?next=/seller" className="rounded-full border border-forest px-6 py-3 text-forest hover:bg-sage">Log in</Link>}
        {user && <Link href="/seller/register" className="rounded-full bg-forest px-6 py-3 text-cream hover:bg-forest-dark">Finish seller setup</Link>}
      </div>
    </main>);

  const n = (st: string) => rows?.filter(r => r.status === st).length ?? 0;
  const LABEL: Record<string, string> = { active: "Live", pending: "In review", rejected: "Changes needed", sold: "Sold", draft: "Draft" };
  const stat = (k: string, v: number) => <div className="rounded-3xl bg-paper p-5 shadow-soft"><p className="text-sm text-ink/60">{k}</p><p className="font-serif text-3xl text-forest">{v}</p></div>;
  return (
    <main className="mx-auto max-w-4xl px-4 py-10">
      <div className="flex items-center gap-4">
        {profile.avatar_url && <img src={profile.avatar_url} alt="" className="h-14 w-14 rounded-full object-cover" />}
        <div className="flex-1"><h1 className="font-serif text-3xl text-forest">Hi, {profile.full_name}</h1><p className="text-sm text-ink/60">Seller dashboard</p></div>
        <Link href="/sell" className="rounded-full bg-forest px-5 py-2.5 text-cream hover:bg-forest-dark">Add new dress</Link>
      </div>
      <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">{stat("Total listings", rows?.length ?? 0)}{stat("Live", n("active"))}{stat("In review", n("pending") + n("rejected"))}{stat("Sold", n("sold"))}</div>
      <h2 className="mt-10 font-serif text-2xl">Your listings</h2>
      {rows && !rows.length && <p className="mt-4 rounded-3xl bg-paper p-8 text-center">You haven’t listed anything yet. <Link href="/sell" className="text-forest underline">Add your first dress</Link></p>}
      <ul className="mt-4 space-y-3">{rows?.map(r => (
        <li key={r.id} className="flex items-center gap-4 rounded-3xl bg-paper p-4 shadow-soft">
          <div className="h-20 w-16 shrink-0 overflow-hidden rounded-xl bg-cream">{r.image_urls[0] && <img src={r.image_urls[0]} alt="" className="h-full w-full object-cover" />}</div>
          <div className="min-w-0 flex-1"><Link href={`/product?id=${encodeURIComponent(r.id)}`} className="block truncate font-serif text-lg">{r.title}</Link><p className="text-sm text-ink/60">{inr(r.price)} · <span className={`rounded-full px-2 py-0.5 text-xs ${r.status === "rejected" ? "bg-blush" : "bg-sage"}`}>{LABEL[r.status] ?? r.status}</span></p>{r.status === "rejected" && r.review_note && <p className="mt-1 text-sm">Note from reviewer: {r.review_note}</p>}</div>
          <div className="flex gap-2 text-sm">
            {r.status !== "sold" && <Link href={`/seller/edit?id=${encodeURIComponent(r.id)}`} className="rounded-full border border-forest px-3 py-1.5 text-forest">Edit</Link>}
            {r.status === "active" && <button onClick={() => setStatus(r.id, "sold")} className="rounded-full border border-forest px-3 py-1.5 text-forest">Mark sold</button>}
            {r.status === "sold" && <button onClick={() => setStatus(r.id, "pending")} className="rounded-full border border-forest px-3 py-1.5 text-forest">Relist</button>}
            <button onClick={() => { if (confirm("Remove this listing?")) setStatus(r.id, "removed"); }} className="rounded-full px-3 py-1.5 text-ink/60 hover:bg-blush">Remove</button>
          </div></li>))}</ul>
    </main>);
}
