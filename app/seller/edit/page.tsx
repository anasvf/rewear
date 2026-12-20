"use client";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/components/AuthProvider";
import { categories } from "@/lib/sample-data";
const inp = "w-full rounded-xl bg-paper px-3 py-2 text-sm";
function EditContent() {
  const id = useSearchParams().get("id") ?? "";
  const r = useRouter(); const { user, ready } = useAuth();
  const [row, setRow] = useState<any | null | undefined>(undefined); const [f, setF] = useState<any>({}); const [imgs, setImgs] = useState<string[]>([]);
  const [add, setAdd] = useState<File[]>([]); const [msg, setMsg] = useState(""); const [busy, setBusy] = useState(false);
  useEffect(() => { if (!supabase || !user) return;
    supabase.from("products").select("*").eq("id", id).eq("seller_id", user.id).maybeSingle().then(({ data }) => { setRow(data ?? null); if (data) { setImgs(data.image_urls);
      setF({ title: data.title, brand: data.brand, category: data.category, size: data.size, colour: data.colour, price: String(data.price), original: data.original_price ? String(data.original_price) : "", grade: data.grade, worn: String(data.times_worn), fabric: data.fabric ?? "", location: data.location ?? "", defects: data.defects ?? "" }); } }); }, [user, id]);
  const set = (k: string) => (e: React.ChangeEvent<any>) => setF({ ...f, [k]: e.target.value });
  if (!ready || (user && row === undefined)) return <main className="p-10">Loading…</main>;
  if (!supabase || !user || row === null) return <main className="p-10">Listing not found. <Link href="/seller" className="text-forest underline">Back to dashboard</Link></main>;

  async function save(e: React.FormEvent) {
    e.preventDefault(); setMsg(""); const price = Number(f.price);
    if (f.title.trim().length < 3 || !f.brand.trim()) return setMsg("Add a title and brand.");
    if (!(price > 0)) return setMsg("Enter a selling price above 0.");
    if (f.grade !== "A" && !f.defects.trim()) return setMsg("Describe all known defects for Grade B or C.");
    if (add.some(x => !["image/jpeg", "image/png", "image/webp"].includes(x.type) || x.size > 5 * 1024 * 1024)) return setMsg("New photos must be JPG, PNG or WebP under 5 MB.");
    if (imgs.length + add.length < 6) return setMsg("Keep at least 6 photos on the listing.");
    setBusy(true); const urls = [...imgs];
    for (const x of add) { const p = `${user!.id}/${crypto.randomUUID()}/add-${x.name.replace(/[^\w.]/g, "_")}`;
      const { error } = await supabase!.storage.from("product-images").upload(p, x, { contentType: x.type });
      if (error) { setBusy(false); return setMsg(`Upload failed: ${error.message}`); } urls.push(supabase!.storage.from("product-images").getPublicUrl(p).data.publicUrl); }
    const { error } = await supabase!.from("products").update({ title: f.title.trim(), brand: f.brand.trim(), category: f.category, size: f.size, colour: f.colour, price, original_price: f.original ? Number(f.original) : null,
      grade: f.grade, times_worn: Number(f.worn) || 0, fabric: f.fabric, location: f.location, defects: f.defects, image_urls: urls, status: row.status === "sold" ? "sold" : "pending", review_note: null }).eq("id", id);
    setBusy(false); if (error) return setMsg(error.message); r.push("/seller");
  }
  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="font-serif text-4xl text-forest">Edit listing</h1>
      {row.review_note && <p className="mt-3 rounded-2xl bg-blush p-4 text-sm"><b>Changes requested:</b> {row.review_note}</p>}
      {row.status !== "sold" && <p className="mt-2 text-sm text-ink/70">After you save, the listing goes back for review before it is live.</p>}
      <form onSubmit={save} className="mt-6 grid gap-4 md:grid-cols-2">
        <label className="text-sm md:col-span-2">Title<input className={inp} value={f.title ?? ""} onChange={set("title")} /></label>
        <label className="text-sm">Brand<input className={inp} value={f.brand ?? ""} onChange={set("brand")} /></label>
        <label className="text-sm">Category<select className={inp} value={f.category} onChange={set("category")}>{categories.map(c => <option key={c}>{c}</option>)}</select></label>
        <label className="text-sm">Size<select className={inp} value={f.size} onChange={set("size")}>{["XS", "S", "M", "L", "XL", "Free"].map(s => <option key={s}>{s}</option>)}</select></label>
        <label className="text-sm">Colour<select className={inp} value={f.colour} onChange={set("colour")}>{["Green", "Pink", "Blue", "Cream", "Purple", "Black", "Red", "Yellow"].map(s => <option key={s}>{s}</option>)}</select></label>
        <label className="text-sm">Selling price (₹)<input type="number" min="1" className={inp} value={f.price ?? ""} onChange={set("price")} /></label>
        <label className="text-sm">Original price (₹)<input type="number" min="1" className={inp} value={f.original ?? ""} onChange={set("original")} /></label>
        <label className="text-sm">Grade<select className={inp} value={f.grade} onChange={set("grade")}><option value="A">A · Like new</option><option value="B">B · Good</option><option value="C">C · Fair</option></select></label>
        <label className="text-sm">Times worn<input type="number" min="0" className={inp} value={f.worn ?? ""} onChange={set("worn")} /></label>
        <label className="text-sm">Fabric<input className={inp} value={f.fabric ?? ""} onChange={set("fabric")} /></label>
        <label className="text-sm">City<input className={inp} value={f.location ?? ""} onChange={set("location")} /></label>
        <label className="text-sm md:col-span-2">Stains, damage and defects<textarea rows={3} className={inp} value={f.defects ?? ""} onChange={set("defects")} /></label>
        <div className="md:col-span-2"><p className="mb-2 text-sm">Photos</p><div className="flex flex-wrap gap-2">{imgs.map(u => <div key={u} className="relative"><img src={u} alt="" className="h-28 w-20 rounded-xl object-cover" />
          <button type="button" aria-label="Remove photo" onClick={() => setImgs(imgs.filter(x => x !== u))} className="absolute right-1 top-1 grid h-6 w-6 place-items-center rounded-full bg-paper text-xs">×</button></div>)}</div>
          <label className="mt-3 block text-sm">Add more photos (for example close-ups of defects)<input type="file" multiple accept="image/jpeg,image/png,image/webp" className="block text-xs" onChange={e => setAdd(Array.from(e.target.files ?? []))} /></label></div>
        {msg && <p role="alert" className="rounded-xl bg-blush p-3 text-sm md:col-span-2">{msg}</p>}
        <div className="flex gap-3 md:col-span-2"><button disabled={busy} className="rounded-full bg-forest px-8 py-3 text-cream disabled:opacity-60">{busy ? "Saving…" : "Save changes"}</button><Link href="/seller" className="rounded-full border border-forest px-8 py-3 text-forest">Cancel</Link></div>
      </form>
    </main>);
}


export default function Edit() {
  return <Suspense fallback={<main className="p-10 text-center">Loading…</main>}><EditContent /></Suspense>;
}
