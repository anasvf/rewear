"use client";
import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { useEffect } from "react";
import { fetchListings } from "@/lib/products";
import { products as samples, categories } from "@/lib/sample-data";
import ProductCard from "@/components/ProductCard";

function Shop() {
  const [live, setLive] = useState<typeof samples>([]);
  useEffect(() => { fetchListings().then(setLive); }, []);
  const products = useMemo(() => [...live, ...samples], [live]);
  const sp = useSearchParams();
  const [cat, setCat] = useState(sp.get("category") ?? "");
  const [grade, setGrade] = useState("");
  const [size, setSize] = useState("");
  const [maxPrice, setMaxPrice] = useState(6000);
  const [verified, setVerified] = useState(false);
  const [sort, setSort] = useState("newest");
  const q = (sp.get("q") ?? "").toLowerCase();

  const list = useMemo(() => {
    const f = products.filter(p => (!cat || p.category === cat) && (!grade || p.grade === grade) && (!size || p.size === size) && p.price <= maxPrice && (!verified || p.qualityChecked) && (!q || `${p.title} ${p.brand}`.toLowerCase().includes(q)));
    const s = { newest: (a: any, b: any) => b.listedOn.localeCompare(a.listedOn), low: (a: any, b: any) => a.price - b.price, high: (a: any, b: any) => b.price - a.price, popular: (a: any, b: any) => b.popularity - a.popularity }[sort]!;
    return [...f].sort(s);
  }, [products, cat, grade, size, maxPrice, verified, sort, q]);

  const sel = "w-full rounded-xl bg-paper px-3 py-2 text-sm";
  return (
    <main className="mx-auto grid max-w-7xl gap-8 px-4 py-10 md:grid-cols-[220px_1fr]">
      <aside className="space-y-4" aria-label="Filters">
        <h1 className="font-serif text-3xl text-forest">Shop</h1>
        <label className="block text-sm">Category<select className={sel} value={cat} onChange={e => setCat(e.target.value)}><option value="">All</option>{categories.map(c => <option key={c}>{c}</option>)}</select></label>
        <label className="block text-sm">Condition<select className={sel} value={grade} onChange={e => setGrade(e.target.value)}><option value="">Any</option><option value="A">Grade A</option><option value="B">Grade B</option><option value="C">Grade C</option></select></label>
        <label className="block text-sm">Size<select className={sel} value={size} onChange={e => setSize(e.target.value)}><option value="">Any</option>{["S","M","L","Free"].map(s => <option key={s}>{s}</option>)}</select></label>
        <label className="block text-sm">Max price: ₹{maxPrice}<input type="range" min={300} max={6000} step={100} value={maxPrice} onChange={e => setMaxPrice(+e.target.value)} className="w-full accent-forest" /></label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={verified} onChange={e => setVerified(e.target.checked)} className="accent-forest" />Quality checked only</label>
      </aside>
      <section>
        <div className="mb-5 flex items-center justify-between"><p className="text-sm text-ink/60">{list.length} dresses</p>
          <select aria-label="Sort" className="rounded-xl bg-paper px-3 py-2 text-sm" value={sort} onChange={e => setSort(e.target.value)}>
            <option value="newest">Newest</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option><option value="popular">Most popular</option></select></div>
        {list.length ? <div className="grid grid-cols-2 gap-5 lg:grid-cols-3">{list.map(p => <ProductCard key={p.id} p={p} />)}</div>
          : <p className="rounded-3xl bg-paper p-8 text-center">No dresses match these filters. Try a higher price or clear a filter.</p>}
      </section>
    </main>);
}
export default function Page() { return <Suspense><Shop /></Suspense>; }
