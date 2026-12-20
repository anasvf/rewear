"use client";
import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Check, PartyPopper } from "lucide-react";
import { advanceOrder, getOrder, inr, Order, STEPS } from "@/lib/orders";
import { DressRain } from "@/components/SwayingDress";
import { play } from "@/lib/sound";
import IssueCard from "@/components/IssueCard";
import DressArt from "@/components/DressArt";

const fmt = (iso: string) => new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
function OrderContent() {
  const [o, setO] = useState<Order | null | undefined>(undefined);
  const sp = useSearchParams();
  const id = sp.get("id") ?? "";
  const isNew = sp.get("new") === "1";
  useEffect(() => setO(getOrder(id) ?? null), [id]);
  useEffect(() => { if (isNew && o) play("success"); }, [isNew, Boolean(o)]); // eslint-disable-line react-hooks/exhaustive-deps
  if (o === undefined) return <main className="p-10 text-center">Loading…</main>;
  if (o === null) return <main className="p-10 text-center">Order not found on this device. <Link href="/orders" className="text-forest underline">My orders</Link></main>;
  const cur = o.events.length - 1;
  const eta = new Date(new Date(o.placedAt).getTime() + 5 * 864e5).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });
  const info = (k: string, v: string) => <div><dt className="text-ink/50">{k}</dt><dd className="font-medium">{v}</dd></div>;
  return (
    <main className="mx-auto max-w-4xl px-4 py-10">
      {isNew && <DressRain />}
      {isNew && <div className="mb-6 flex items-center gap-3 rounded-3xl bg-sage p-5 text-forest-dark"><PartyPopper /><div><p className="font-serif text-xl">Order confirmed</p><p className="text-sm">Thank you. We’ve told the seller to start packing.</p></div></div>}
      <div className="flex flex-wrap items-end justify-between gap-2"><h1 className="font-serif text-3xl text-forest">Order {o.id}</h1><p className="text-sm text-ink/60">Placed {fmt(o.placedAt)}</p></div>
      <div className="mt-6 grid gap-6 md:grid-cols-[1fr_320px]">
        <section className="rounded-3xl bg-paper p-6 shadow-soft" aria-label="Order tracking">
          <p className="text-sm text-ink/60">{cur < 4 ? `Expected delivery by ${eta}` : STEPS[cur].label}</p>
          <ol className="mt-4">{STEPS.map((s, i) => { const done = i <= cur, now = i === cur;
            return (<li key={s.label} className="relative flex gap-4 pb-6 last:pb-0">
              {i < STEPS.length - 1 && <span className={`absolute left-[13px] top-7 h-full w-0.5 ${i < cur ? "bg-forest" : "bg-forest/15"}`} />}
              <span className={`z-10 grid h-7 w-7 shrink-0 place-items-center rounded-full ${done ? "bg-forest text-cream" : "bg-cream ring-1 ring-forest/20"} ${now ? "animate-pulse ring-4 ring-sage" : ""}`}>{done && <Check size={14} />}</span>
              <div><p className={done ? "font-medium" : "text-ink/50"}>{s.label}</p>{now && <p className="text-sm text-ink/70">{s.desc}</p>}{o.events[i] && <p className="text-xs text-ink/50">{fmt(o.events[i].at)}</p>}</div></li>); })}</ol>
          {cur >= 2 && <dl className="mt-6 grid grid-cols-2 gap-3 rounded-2xl bg-cream p-4 text-sm">{info("Courier", o.courier)}{info("Tracking ID", o.trackingId)}{info("Security seal", o.sealId)}{cur === 3 && info("Delivery OTP", o.deliveryOtp)}</dl>}
          {cur >= 4 && <IssueCard order={o} />}
          {cur < STEPS.length - 1 && <button data-sound="pop" onClick={() => setO(advanceOrder(o.id) ?? o)} className="mt-6 rounded-full border border-dashed border-forest px-4 py-2 text-sm text-forest">Demo: move to next status</button>}
        </section>
        <aside className="space-y-4 text-sm">
          <div className="rounded-3xl bg-paper p-5 shadow-soft">
            <div className="flex gap-3"><div className="h-20 w-16 shrink-0 overflow-hidden rounded-xl">{o.image ? <img src={o.image} alt="" className="h-full w-full object-cover" /> : <DressArt category={o.category} colour={o.colour} tint={o.tint} />}</div>
              <div><p className="text-ink/60">{o.brand} · Size {o.size}</p><p className="font-serif text-lg leading-snug">{o.title}</p></div></div>
            <div className="mt-4 space-y-1">
              <div className="flex justify-between"><span>Dress price</span><span>{inr(o.price)}</span></div>
              <div className="flex justify-between"><span>Shipping</span><span>{o.shipping ? inr(o.shipping) : "Free"}</span></div>
              <div className="flex justify-between"><span>Platform fee</span><span>{inr(o.fee)}</span></div>
              <div className="flex justify-between border-t border-forest/20 pt-2 font-semibold"><span>Total paid</span><span>{inr(o.total)}</span></div></div></div>
          <div className="rounded-3xl bg-paper p-5 shadow-soft"><p className="font-medium">Delivering to</p><p className="mt-1 text-ink/70">{o.address.name}<br />{o.address.line}, {o.address.city}, {o.address.state} {o.address.pincode}<br />{o.address.phone}</p></div>
        </aside>
      </div>
    </main>);
}

export default function OrderPage() {
  return <Suspense fallback={<main className="p-10 text-center">Loading order…</main>}><OrderContent /></Suspense>;
}
