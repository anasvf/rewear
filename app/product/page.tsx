"use client";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ShieldCheck, Star, MessageCircle } from "lucide-react";
import Link from "next/link";
import { breakdown, inr } from "@/lib/orders";
import { getProduct, gradeInfo, isSample, Product } from "@/lib/sample-data";
import { fetchListing } from "@/lib/products";
import ConditionBadge from "@/components/ConditionBadge";
import DressArt from "@/components/DressArt";

const shots = ["Full front","Full back","Fabric close-up","Neckline","Sleeves","Zipper and stitching","Defects"];
function ProductContent() {
  const id = useSearchParams().get("id") ?? "";
  const [p, setP] = useState<Product | null | undefined>(getProduct(id));
  const [active, setActive] = useState(0);
  useEffect(() => { if (!p) fetchListing(id).then(r => setP(r)); }, [id, p]);
  if (!p) return <main className="p-10 text-center">Loading dress…</main>;
  const imgs = p.images ?? [];
  const m = Object.entries(p.measurements).filter(([, v]) => v);
  return (
    <main className="mx-auto grid max-w-7xl gap-10 px-4 py-10 md:grid-cols-2">
      <div>
        <div className="aspect-[4/5] overflow-hidden rounded-3xl shadow-soft">
          {imgs.length ? <img src={imgs[active]} alt={`${p.title}, ${shots[active] ?? "photo"}`} className="h-full w-full object-cover" /> : <DressArt category={p.category} colour={p.colour} tint={p.tint} />}
        </div>
        {imgs.length > 1 && <div className="mt-3 flex gap-2 overflow-x-auto">{imgs.map((src, i) => <button key={src} onClick={() => setActive(i)} aria-label={shots[i] ?? `Photo ${i + 1}`} className={`h-20 w-16 shrink-0 overflow-hidden rounded-xl ${i === active ? "ring-2 ring-forest" : ""}`}><img src={src} alt="" className="h-full w-full object-cover" /></button>)}</div>}
        {p.video && <video src={p.video} controls preload="metadata" className="mt-3 w-full rounded-2xl" />}
        {isSample(p.id) && <p className="mt-2 text-xs text-ink/50">Sample listing for demonstration. Real listings show the seller’s own photos.</p>}
      </div>
      <div>
        <p className="text-sm text-ink/60">{p.brand} · {p.category}</p>
        <h1 className="font-serif text-4xl text-forest">{p.title}</h1>
        <p className="mt-2 text-2xl font-semibold">₹{p.price.toLocaleString("en-IN")} {p.originalPrice && <span className="text-base font-normal text-ink/50 line-through">₹{p.originalPrice.toLocaleString("en-IN")}</span>}</p>
        {(() => { const b = breakdown(p.price); return <p className="mt-1 text-sm text-ink/70">+ {b.shipping ? `${inr(b.shipping)} shipping` : "free shipping"} + {inr(b.fee)} platform fee · Total {inr(b.total)}</p>; })()}
        <div className="mt-3 flex items-center gap-2"><ConditionBadge grade={p.grade} />{p.qualityChecked && <span className="text-sm text-forest">Inspection report attached</span>}</div>
        <p className="mt-2 text-sm text-ink/70">{gradeInfo[p.grade].desc}</p>
        <div className="mt-6 flex gap-3">
          <Link href={`/checkout?id=${encodeURIComponent(p.id)}`} data-sound="whoosh" className="flex-1 rounded-full bg-forest py-3 text-center text-cream hover:bg-forest-dark">Buy now</Link>
          <button className="flex-1 rounded-full border border-forest py-3 text-forest hover:bg-sage">Add to cart</button>
        </div>
        <button className="mt-3 flex items-center gap-2 text-sm text-forest"><MessageCircle size={16} />Ask seller</button>
        <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-2 rounded-3xl bg-paper p-6 text-sm shadow-soft">
          {[["Size",p.size],["Colour",p.colour],["Fabric",p.fabric || "Not stated"],["Times worn",p.timesWorn],["Location",p.location || "Not stated"],["Listed",p.listedOn]].map(([k, v]) => <div key={k as string}><dt className="text-ink/50">{k}</dt><dd>{v}</dd></div>)}
        </dl>
        {m.length > 0 && <><h2 className="mt-8 font-serif text-xl">Measurements (inches)</h2><p className="mt-1 text-sm">{m.map(([k, v]) => `${k} ${v}`).join(" · ")}</p></>}
        <h2 className="mt-6 font-serif text-xl">Condition report</h2>
        <p className="mt-1 text-sm">{p.defects.length ? p.defects.join("; ") : "No defects disclosed by the seller."}</p>
        <p className="mt-6 text-sm">Sold by {p.seller.name}{p.seller.rating > 0 && <> · <Star size={14} className="inline fill-forest text-forest" /> {p.seller.rating} · {p.seller.sales} sales</>}</p>
        <p className="mt-6 flex gap-2 rounded-2xl bg-sage p-4 text-sm"><ShieldCheck className="shrink-0 text-forest" />Report wrong items, undisclosed damage or size mismatches within 24 hours of delivery. Your statutory consumer rights always apply.</p>
      </div>
    </main>);
}


export default function ProductPage() {
  return <Suspense fallback={<main className="p-10 text-center">Loading dress…</main>}><ProductContent /></Suspense>;
}
