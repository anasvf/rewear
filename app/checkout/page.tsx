"use client";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useRouter } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { getProduct, Product } from "@/lib/sample-data";
import { fetchListing } from "@/lib/products";
import { breakdown, createOrder, inr } from "@/lib/orders";
import DressArt from "@/components/DressArt";

const inp = "w-full rounded-xl bg-paper px-3 py-2 text-sm";
function CheckoutContent() {
  const r = useRouter();
  const id = useSearchParams().get("id") ?? "";
  const [p, setP] = useState<Product | null | undefined>(getProduct(id));
  const [a, setA] = useState({ name: "", phone: "", line: "", city: "", state: "", pincode: "" });
  const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  useEffect(() => { if (!p) fetchListing(id).then(setP); }, [p, id]);
  if (!p) return <main className="p-10 text-center">Loading…</main>;
  const b = breakdown(p.price);
  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement>) => setA({ ...a, [k]: e.target.value });

  function pay(e: React.FormEvent) {
    e.preventDefault(); setErr("");
    if (a.name.trim().length < 2) return setErr("Enter the receiver’s name.");
    if (!/^[6-9]\d{9}$/.test(a.phone)) return setErr("Enter a valid 10-digit mobile number.");
    if (a.line.trim().length < 6 || !a.city.trim() || !a.state.trim()) return setErr("Complete the address, city and state.");
    if (!/^\d{6}$/.test(a.pincode)) return setErr("Enter a 6-digit pincode.");
    setBusy(true);
    // DEV MODE: payment is simulated. Razorpay replaces this step in Stage 4. No card details are collected.
    setTimeout(() => { const o = createOrder(p!, a); r.push(`/orders/view?id=${encodeURIComponent(o.id)}&new=1`); }, 900);
  }
  const row = (k: string, v: string, bold = false) => <div className={`flex justify-between ${bold ? "border-t border-forest/20 pt-3 text-lg font-semibold" : ""}`}><span>{k}</span><span>{v}</span></div>;
  return (
    <main className="mx-auto grid max-w-5xl gap-8 px-4 py-10 md:grid-cols-[1fr_360px]">
      <form onSubmit={pay} className="space-y-4">
        <h1 className="font-serif text-4xl text-forest">Checkout</h1>
        <h2 className="font-serif text-xl">Delivery address</h2>
        <label className="block text-sm">Full name<input className={inp} value={a.name} onChange={set("name")} autoComplete="name" /></label>
        <label className="block text-sm">Mobile number<input className={inp} value={a.phone} onChange={set("phone")} inputMode="numeric" maxLength={10} autoComplete="tel" /></label>
        <label className="block text-sm">Address<input className={inp} value={a.line} onChange={set("line")} autoComplete="street-address" /></label>
        <div className="grid grid-cols-3 gap-3">
          <label className="text-sm">City<input className={inp} value={a.city} onChange={set("city")} /></label>
          <label className="text-sm">State<input className={inp} value={a.state} onChange={set("state")} /></label>
          <label className="text-sm">Pincode<input className={inp} value={a.pincode} onChange={set("pincode")} inputMode="numeric" maxLength={6} /></label>
        </div>
        {err && <p role="alert" className="rounded-xl bg-blush p-3 text-sm">{err}</p>}
        <button disabled={busy} className="w-full rounded-full bg-forest py-3 text-cream hover:bg-forest-dark disabled:opacity-60">{busy ? "Confirming your order…" : `Pay ${inr(b.total)}`}</button>
        <p className="text-xs text-ink/60">Test mode: no real payment is taken. Razorpay checkout is added in the payments stage.</p>
      </form>
      <aside className="h-fit space-y-3 rounded-3xl bg-paper p-6 text-sm shadow-soft">
        <div className="flex gap-3">
          <div className="h-24 w-20 shrink-0 overflow-hidden rounded-xl">{p.images?.length ? <img src={p.images[0]} alt="" className="h-full w-full object-cover" /> : <DressArt category={p.category} colour={p.colour} tint={p.tint} />}</div>
          <div><p className="text-ink/60">{p.brand} · Size {p.size}</p><p className="font-serif text-lg leading-snug">{p.title}</p></div>
        </div>
        <h2 className="pt-2 font-serif text-xl">Price details</h2>
        {row("Dress price", inr(b.price))}
        {row("Shipping", b.shipping ? inr(b.shipping) : "Free")}
        {row("Platform fee", inr(b.fee))}
        {row("Total", inr(b.total), true)}
        <p className="flex gap-2 rounded-2xl bg-sage p-3 text-xs"><ShieldCheck size={16} className="shrink-0 text-forest" />24-hour issue window after delivery. Your statutory consumer rights always apply.</p>
      </aside>
    </main>);
}


export default function Checkout() {
  return <Suspense fallback={<main className="p-10 text-center">Loading checkout…</main>}><CheckoutContent /></Suspense>;
}
