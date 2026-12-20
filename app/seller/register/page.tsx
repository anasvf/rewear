"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/components/AuthProvider";
const inp = "w-full rounded-xl bg-paper px-3 py-2 text-sm";
export default function Register() {
  const r = useRouter(); const { user, profile, ready, refreshProfile } = useAuth();
  const [f, setF] = useState({ name: "", phone: "", address: "", city: "", state: "", pincode: "" });
  const [photo, setPhoto] = useState<File | null>(null); const [agree, setAgree] = useState(false);
  const [msg, setMsg] = useState(""); const [busy, setBusy] = useState(false);
  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement>) => setF({ ...f, [k]: e.target.value });
  if (!ready) return <main className="p-10">Loading…</main>;
  if (!supabase) return <main className="p-10">Supabase is not connected yet. See the README.</main>;
  if (!user) return <main className="mx-auto max-w-xl p-10"><h1 className="font-serif text-3xl text-forest">Create your seller account</h1><p className="mt-2">First create a login, then add your seller details.</p><Link href="/login?mode=up&next=/seller/register" className="mt-4 inline-block rounded-full bg-forest px-6 py-3 text-cream">Create a login</Link></main>;
  if (profile?.is_seller) { r.replace("/seller"); return null; }

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setMsg("");
    if (f.name.trim().length < 2) return setMsg("Enter your full name.");
    if (!/^[6-9]\d{9}$/.test(f.phone)) return setMsg("Enter a valid 10-digit mobile number.");
    if (f.address.trim().length < 6 || !f.city.trim() || !f.state.trim()) return setMsg("Complete your address, city and state.");
    if (!/^\d{6}$/.test(f.pincode)) return setMsg("Enter a 6-digit pincode.");
    if (!photo) return setMsg("Add a profile photo.");
    if (!["image/jpeg", "image/png", "image/webp"].includes(photo.type) || photo.size > 2 * 1024 * 1024) return setMsg("Profile photo must be JPG, PNG or WebP under 2 MB.");
    if (!agree) return setMsg("Accept the seller terms to continue.");
    setBusy(true);
    const path = `${user!.id}/avatar-${Date.now()}.${photo.type.split("/")[1]}`;
    const up = await supabase!.storage.from("avatars").upload(path, photo, { contentType: photo.type });
    if (up.error) { setBusy(false); return setMsg(`Photo upload failed: ${up.error.message}`); }
    const { error } = await supabase!.from("profiles").upsert({ id: user!.id, full_name: f.name.trim(), phone: f.phone, address: f.address.trim(), city: f.city.trim(), state: f.state.trim(), pincode: f.pincode,
      avatar_url: supabase!.storage.from("avatars").getPublicUrl(path).data.publicUrl, is_seller: true, seller_terms_accepted_at: new Date().toISOString() });
    setBusy(false);
    if (error) return setMsg(error.message);
    await refreshProfile(); r.push("/seller");
  }
  return (
    <main className="mx-auto max-w-xl px-4 py-10">
      <h1 className="font-serif text-4xl text-forest">Seller details</h1>
      <p className="mt-2 text-ink/70">Signed in as {user.email}. Your phone and address are private and used only for pickups and payouts.</p>
      <form onSubmit={submit} className="mt-6 space-y-4">
        <label className="block text-sm">Full name<input className={inp} value={f.name} onChange={set("name")} /></label>
        <label className="block text-sm">Mobile number<input className={inp} value={f.phone} onChange={set("phone")} inputMode="numeric" maxLength={10} /></label>
        <label className="block text-sm">Pickup address<input className={inp} value={f.address} onChange={set("address")} /></label>
        <div className="grid grid-cols-3 gap-3">
          <label className="text-sm">City<input className={inp} value={f.city} onChange={set("city")} /></label>
          <label className="text-sm">State<input className={inp} value={f.state} onChange={set("state")} /></label>
          <label className="text-sm">Pincode<input className={inp} value={f.pincode} onChange={set("pincode")} inputMode="numeric" maxLength={6} /></label>
        </div>
        <label className="block text-sm">Profile photo (JPG, PNG or WebP, up to 2 MB)<input type="file" accept="image/jpeg,image/png,image/webp" className="mt-1 block text-xs" onChange={e => setPhoto(e.target.files?.[0] ?? null)} /></label>
        <ul className="list-disc space-y-1 rounded-2xl bg-sage p-4 pl-8 text-sm">
          <li>List only dresses you own, with your own photos of the actual item.</li>
          <li>Disclose every stain, damage and repair.</li>
          <li>Pack and ship within the time shown on each order.</li>
          <li>Buyer protection and legal consumer rights apply to your sales.</li>
        </ul>
        <label className="flex gap-2 text-sm"><input type="checkbox" checked={agree} onChange={e => setAgree(e.target.checked)} className="mt-1 accent-forest" />I agree to these seller terms.</label>
        {msg && <p role="alert" className="rounded-xl bg-blush p-3 text-sm">{msg}</p>}
        <button disabled={busy} className="w-full rounded-full bg-forest py-3 text-cream hover:bg-forest-dark disabled:opacity-60">{busy ? "Saving…" : "Create seller account"}</button>
      </form>
    </main>);
}
