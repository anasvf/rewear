"use client";
import Link from "next/link";
import { motion } from "framer-motion";
import { ShieldCheck, BadgeCheck, Leaf, Camera, PackageCheck, Clock } from "lucide-react";
import { products, categories } from "@/lib/sample-data";
import DressArt from "@/components/DressArt";
import { ClothesRail } from "@/components/SwayingDress";
import CatImage from "@/components/CatImage";
import ProductCard from "@/components/ProductCard";

const brands = Object.values(products.reduce((a: any, p) => { const o = p.originalPrice ? Math.round((1 - p.price / p.originalPrice) * 100) : 0; const b = a[p.category] ?? { name: p.category, off: 0, count: 0, tint: p.tint }; b.off = Math.max(b.off, o); b.count++; a[p.category] = b; return a; }, {})).slice(0, 4) as { name: string; off: number; count: number; tint: string }[];
const edits: [string, string][] = [["Cosy loungewear","Loungewear and Nightwear"],["Everyday co-ords","Co-ord Sets"],["Kurti favourites","Kurti and Kurta Sets"],["Work week","Office Wear"],["Weekend hoodies","Western Wear"]];
const promo = ["Free to list", "Quality checked dresses", "24-hour issue window", "Secure Razorpay payments"];
const steps = [[Camera,"List with real photos","Sellers upload seven required photos and a short video."],[BadgeCheck,"Checked and verified","Listings are moderated. Quality Checked items are inspected in person."],[PackageCheck,"Sealed and delivered","Every order ships with a seal ID and delivery OTP."],[Clock,"24 hours to report issues","Wrong item or undisclosed damage? Report it with photos."]] as const;

export default function Home() {
  return (
    <main>
      <div className="overflow-hidden bg-forest py-2 text-sm text-cream"><div className="flex w-max animate-marquee gap-12">
        {[...promo, ...promo, ...promo, ...promo].map((t, i) => <span key={i}>{t}</span>)}</div></div>

      <section className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 md:grid-cols-2">
        <div>
          <motion.h1 initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="font-serif text-5xl leading-[1.05] text-forest md:text-7xl">Good style.<br />Better stories.</motion.h1>
          <p className="mt-5 max-w-md text-lg text-ink/75">Discover pre-loved dresses worth falling for. Shop sustainably, save money and give beautiful fashion another life.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/shop" className="rounded-full bg-forest px-6 py-3 text-cream hover:bg-forest-dark">Explore dresses</Link>
            <Link href="/seller" className="rounded-full border border-forest px-6 py-3 text-forest hover:bg-sage">Sell your dress</Link>
          </div>
        </div>
        <div className="relative h-[460px]">
          <div className="absolute inset-0 rounded-[2.5rem] bg-sage" />
          <div className="absolute inset-6 grid grid-cols-2 gap-3">{[products[1], products[4]].map(p => <div key={p.id} className="overflow-hidden rounded-[1.5rem]">{p.images?.length ? <img src={p.images[0]} alt={p.title} className="h-full w-full object-cover" /> : <DressArt category={p.category} colour={p.colour} tint={p.tint} />}</div>)}</div>
          {[["Quality checked",BadgeCheck,"left-[-12px] top-10"],["Buyer protection",ShieldCheck,"right-[-8px] top-1/2"],["Pre-loved, planet-friendly",Leaf,"bottom-8 left-6"]].map(([t,I,pos],i) => {
            const Icon = I as typeof Leaf;
            return <motion.div key={t as string} animate={{ y: [0, -6, 0] }} transition={{ repeat: Infinity, duration: 4 + i, ease: "easeInOut" }}
              className={`absolute ${pos} flex items-center gap-2 rounded-full bg-paper px-4 py-2 text-sm shadow-soft`}><Icon size={16} className="text-forest" />{t as string}</motion.div>; })}
        </div>
      </section>

      <ClothesRail />
      <section className="mx-auto max-w-7xl px-4 py-8">
        <div className="flex gap-5 overflow-x-auto pb-2">{categories.map((c, i) => (
          <Link key={c} href={`/shop?category=${encodeURIComponent(c)}`} className="w-20 shrink-0 text-center text-xs">
            <span className="mx-auto block h-20 w-20 overflow-hidden rounded-full bg-cream"><CatImage category={c} /></span>
            <span className="mt-2 block">{c}</span></Link>))}</div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-8">
        <h2 className="font-serif text-3xl text-forest">In the spotlight</h2>
        <div className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-4">{brands.map(b => (
          <Link key={b.name} href={`/shop?category=${encodeURIComponent(b.name)}`} className="group relative block aspect-[4/3] overflow-hidden rounded-3xl shadow-soft">
            <CatImage category={b.name} /><span className="absolute inset-0 bg-gradient-to-t from-forest-dark/80 via-transparent to-transparent" />
            <span className="absolute inset-x-0 bottom-0 p-4 text-cream"><span className="block font-serif text-lg leading-tight">{b.name}</span><span className="block text-sm">Up to {b.off}% off · {b.count} pre-loved</span></span></Link>))}</div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-8">
        <h2 className="font-serif text-3xl text-forest">Editors’ picks</h2>
        <div className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-5">{edits.map(([t, c], i) => (
          <Link key={t} href={`/shop?category=${encodeURIComponent(c)}`} className="relative block aspect-[3/4] overflow-hidden rounded-3xl shadow-soft">
            <CatImage category={c} pick={i} /><span className="absolute inset-0 bg-gradient-to-t from-forest-dark/80 via-transparent to-transparent" />
            <span className="absolute inset-x-0 bottom-0 p-4 font-serif text-lg leading-tight text-cream">{t}</span></Link>))}</div>
      </section>

      {([["Trending dresses", [...products].sort((a,b)=>b.popularity-a.popularity)], ["Recently added", [...products].sort((a,b)=>b.listedOn.localeCompare(a.listedOn))], ["Quality checked", products.filter(p=>p.qualityChecked)]] as const).map(([title, list]) => (
        <motion.section key={title} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-80px" }} transition={{ duration: 0.5 }} className="mx-auto max-w-7xl px-4 py-10">
          <h2 className="font-serif text-3xl text-forest">{title}</h2>
          <div className="mt-5 grid grid-cols-2 gap-5 md:grid-cols-4">{list.slice(0,4).map(p => <ProductCard key={p.id} p={p} />)}</div>
        </motion.section>))}

      <section id="how" className="mx-auto max-w-7xl px-4 py-14">
        <h2 className="font-serif text-3xl text-forest">How REWEAR works</h2>
        <ol className="mt-6 grid gap-4 md:grid-cols-4">{steps.map(([Icon,t,d],i) => <li key={t} className="rounded-3xl bg-paper p-6 shadow-soft"><Icon className="text-forest" /><h3 className="mt-3 font-serif text-xl">{i+1}. {t}</h3><p className="mt-1 text-sm text-ink/70">{d}</p></li>)}</ol>
      </section>

      <section id="protection" className="mx-auto max-w-7xl px-4">
        <div className="rounded-[2rem] bg-forest p-10 text-cream md:p-14">
          <h2 className="font-serif text-3xl">Buyer protection on every order</h2>
          <p className="mt-3 max-w-2xl text-cream/80">You have 24 hours after delivery to report a wrong item, undisclosed damage, major stains or a size mismatch. We compare your photos with the original listing and arrange a return or refund when the complaint is valid. Your statutory consumer rights always apply.</p>
        </div>
      </section>
    </main>
  );
}
