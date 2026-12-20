"use client";
import { useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/components/AuthProvider";
import { categories } from "@/lib/sample-data";

const shots = ["Full front","Full back","Fabric close-up","Neckline","Sleeves","Zipper and stitching","Existing damage or stains (if any)"];
const MAX = 5 * 1024 * 1024, TYPES = ["image/jpeg", "image/png", "image/webp"];
const inp = "w-full rounded-xl bg-paper px-3 py-2 text-sm";
const VT = ["video/mp4", "video/webm", "video/quicktime"];
const duration = (f: File) => new Promise<number>(res => { const v = document.createElement("video"); v.preload = "metadata"; v.onloadedmetadata = () => { URL.revokeObjectURL(v.src); res(v.duration); }; v.onerror = () => res(0); v.src = URL.createObjectURL(f); });

export default function Sell() {
  const { user, profile, ready } = useAuth();
  const [video, setVideo] = useState<File | null>(null);
  const [files, setFiles] = useState<(File | null)[]>(Array(7).fill(null));
  const [f, setF] = useState({ title: "", brand: "", category: categories[0], size: "M", colour: "Green", price: "", original: "", grade: "A", worn: "1", fabric: "", location: "", defects: "" });
  const [ok, setOk] = useState(false); const [msg, setMsg] = useState(""); const [busy, setBusy] = useState(false); const [doneId, setDoneId] = useState("");
  const set = (k: string) => (e: React.ChangeEvent<any>) => setF({ ...f, [k]: e.target.value });

  if (!ready) return <main className="p-10">Loading…</main>;
  if (!supabase) return <main className="mx-auto max-w-xl p-10"><h1 className="font-serif text-3xl text-forest">Connect Supabase to start selling</h1><p className="mt-3">Add your project URL and anon key to <code>.env.local</code>, run <code>supabase/schema.sql</code>, then restart. Steps are in the README.</p></main>;
  if (!user) return <main className="mx-auto max-w-xl p-10"><h1 className="font-serif text-3xl text-forest">Log in to sell your dress</h1><Link href="/login?next=/sell" className="mt-4 inline-block rounded-full bg-forest px-6 py-3 text-cream">Log in or sign up</Link></main>;
  if (!profile?.is_seller) return <main className="mx-auto max-w-xl p-10"><h1 className="font-serif text-3xl text-forest">Set up your seller account first</h1><Link href="/seller/register" className="mt-4 inline-block rounded-full bg-forest px-6 py-3 text-cream">Create seller account</Link></main>;

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setMsg("");
    const price = Number(f.price);
    if (f.title.trim().length < 3 || !f.brand.trim()) return setMsg("Add a title and brand.");
    if (!(price > 0)) return setMsg("Enter a selling price above 0.");
    if (files.slice(0, 6).some(x => !x)) return setMsg("Upload the first six photos. Only the damage photo is optional.");
    if (f.grade !== "A" && !f.defects.trim()) return setMsg("Describe all known defects for Grade B or C.");
    if (!ok) return setMsg("Confirm that the photos are genuine and defects are disclosed.");
    for (const x of files) if (x && (!TYPES.includes(x.type) || x.size > MAX)) return setMsg(`${x.name}: use JPG, PNG or WebP under 5 MB.`);
    if (video) { if (!VT.includes(video.type) || video.size > 30 * 1024 * 1024) return setMsg("Video must be MP4, WebM or MOV under 30 MB."); const d = await duration(video); if (d < 10 || d > 30) return setMsg("Video must be 10 to 30 seconds long."); }
    setBusy(true);
    const urls: string[] = []; const folder = `${user!.id}/${crypto.randomUUID()}`;
    for (const [i, x] of files.entries()) { if (!x) continue;
      const path = `${folder}/${i}-${x.name.replace(/[^\\w.]/g, "_")}`;
      const { error } = await supabase!.storage.from("product-images").upload(path, x, { contentType: x.type });
      if (error) { setBusy(false); return setMsg(`Upload failed: ${error.message}`); }
      urls.push(supabase!.storage.from("product-images").getPublicUrl(path).data.publicUrl); }
    let videoUrl: string | null = null;
    if (video) { const vp = `${folder}/video-${video.name.replace(/[^\\w.]/g, "_")}`; const vu = await supabase!.storage.from("product-videos").upload(vp, video, { contentType: video.type });
      if (vu.error) { setBusy(false); return setMsg(`Video upload failed: ${vu.error.message}`); } videoUrl = supabase!.storage.from("product-videos").getPublicUrl(vp).data.publicUrl; }
    const { data, error } = await supabase!.from("products").insert({ seller_id: user!.id, status: "pending", title: f.title.trim(), brand: f.brand.trim(), category: f.category, size: f.size, colour: f.colour,
      price, original_price: f.original ? Number(f.original) : null, grade: f.grade, times_worn: Number(f.worn) || 0, fabric: f.fabric, location: f.location, defects: f.defects, image_urls: urls, video_url: videoUrl, seller_name: profile!.full_name }).select("id").single();
    setBusy(false);
    if (error) return setMsg(error.message);
    setDoneId(data.id);
  }
  if (doneId) return <main className="mx-auto max-w-xl p-10"><h1 className="font-serif text-3xl text-forest">Submitted for review</h1><p className="mt-2">Your dress goes live once our team approves it. You will see the result on your dashboard.</p><Link href="/seller" className="mt-4 inline-block rounded-full bg-forest px-6 py-3 text-cream">Go to dashboard</Link></main>;

  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="font-serif text-4xl text-forest">Sell your dress</h1>
      <p className="mt-2 text-ink/70">Use your own photos of the actual dress. Free to list.</p>
      <form onSubmit={submit} className="mt-8 space-y-8">
        <fieldset className="grid gap-4 md:grid-cols-2"><legend className="mb-2 font-serif text-xl">About the dress</legend>
          <label className="text-sm md:col-span-2">Title<input className={inp} value={f.title} onChange={set("title")} /></label>
          <label className="text-sm">Brand<input className={inp} value={f.brand} onChange={set("brand")} /></label>
          <label className="text-sm">Category<select className={inp} value={f.category} onChange={set("category")}>{categories.map(c => <option key={c}>{c}</option>)}</select></label>
          <label className="text-sm">Size<select className={inp} value={f.size} onChange={set("size")}>{["XS","S","M","L","XL","Free"].map(s => <option key={s}>{s}</option>)}</select></label>
          <label className="text-sm">Colour<select className={inp} value={f.colour} onChange={set("colour")}>{["Green","Pink","Blue","Cream","Purple","Black","Red","Yellow","Grey","Brown","White"].map(s => <option key={s}>{s}</option>)}</select></label>
          <label className="text-sm">Selling price (₹)<input type="number" min="1" className={inp} value={f.price} onChange={set("price")} /></label>
          <label className="text-sm">Original price (₹, optional)<input type="number" min="1" className={inp} value={f.original} onChange={set("original")} /></label>
          <label className="text-sm">Fabric<input className={inp} value={f.fabric} onChange={set("fabric")} /></label>
          <label className="text-sm">Your city<input className={inp} value={f.location} onChange={set("location")} /></label>
        </fieldset>
        <fieldset className="grid gap-4 md:grid-cols-2"><legend className="mb-2 font-serif text-xl">Condition</legend>
          <label className="text-sm">Grade<select className={inp} value={f.grade} onChange={set("grade")}><option value="A">A · Like new</option><option value="B">B · Good</option><option value="C">C · Fair</option></select></label>
          <label className="text-sm">Times worn<input type="number" min="0" className={inp} value={f.worn} onChange={set("worn")} /></label>
          <label className="text-sm md:col-span-2">Stains, damage, stitching, zipper and buttons<textarea rows={3} className={inp} value={f.defects} onChange={set("defects")} placeholder="List every defect. Write “None” if there are none." /></label>
        </fieldset>
        <fieldset><legend className="mb-2 font-serif text-xl">Photos (JPG, PNG or WebP, up to 5 MB each)</legend>
          <div className="grid gap-3 md:grid-cols-2">{shots.map((s, i) => <label key={s} className="rounded-xl bg-paper p-3 text-sm">{i + 1}. {s}
            <input type="file" accept="image/jpeg,image/png,image/webp" className="mt-1 block w-full text-xs" onChange={e => setFiles(files.map((x, j) => j === i ? e.target.files?.[0] ?? null : x))} />
            {files[i] && <span className="text-xs text-forest">{files[i]!.name}</span>}</label>)}</div>
        </fieldset>
        <fieldset><legend className="mb-2 font-serif text-xl">Video (optional, 10 to 30 seconds)</legend>
          <p className="mb-2 text-sm text-ink/70">Show the whole dress, fabric, stitching, buttons, zipper and any defects. MP4, WebM or MOV, up to 30 MB.</p>
          <input type="file" accept="video/mp4,video/webm,video/quicktime" className="block text-xs" onChange={e => setVideo(e.target.files?.[0] ?? null)} />{video && <span className="text-xs text-forest">{video.name}</span>}</fieldset>
        <label className="flex gap-2 text-sm"><input type="checkbox" checked={ok} onChange={e => setOk(e.target.checked)} className="mt-1 accent-forest" />I confirm that these are genuine photographs of the actual product and I have accurately disclosed all known defects and the condition.</label>
        {msg && <p role="alert" className="rounded-xl bg-blush p-3 text-sm">{msg}</p>}
        <button disabled={busy} className="rounded-full bg-forest px-8 py-3 text-cream hover:bg-forest-dark disabled:opacity-60">{busy ? "Uploading…" : "Publish listing"}</button>
      </form>
    </main>);
}
