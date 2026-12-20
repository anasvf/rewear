"use client";
import Link from "next/link";
import { useState } from "react";
import { motion } from "framer-motion";
import { Heart, BadgeCheck } from "lucide-react";
import { Product, isSample } from "@/lib/sample-data";
import ConditionBadge from "./ConditionBadge";
import DressArt from "./DressArt";

export default function ProductCard({ p }: { p: Product }) {
  const [liked, setLiked] = useState(false);
  const off = p.originalPrice ? Math.round((1 - p.price / p.originalPrice) * 100) : 0;
  const real = !!p.images?.length;
  return (
    <motion.article layout style={{ position: "relative" }} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <Link href={`/product?id=${p.id}`} className="block">
        <div className="relative aspect-[3/4] overflow-hidden rounded-3xl shadow-soft">
          {real ? <img src={p.images![0]} alt={p.title} className="h-full w-full object-cover" loading="lazy" /> : <DressArt category={p.category} colour={p.colour} tint={p.tint} />}
          <div className="absolute left-3 top-3"><ConditionBadge grade={p.grade} /></div>
          {isSample(p.id) && <span className="absolute bottom-2 right-3 rounded-full bg-paper/80 px-2 py-0.5 text-[10px]">Sample</span>}
          {p.qualityChecked && <span className="absolute bottom-2 left-3 flex items-center gap-1 rounded-full bg-forest px-2.5 py-1 text-xs text-cream"><BadgeCheck size={14} />Quality checked</span>}
        </div>
        <div className="px-1 pt-3">
          <p className="text-sm text-ink/60">{p.brand} · Size {p.size}</p>
          <h3 className="font-serif text-lg leading-snug">{p.title}</h3>
          <p className="mt-1"><span className="font-semibold">₹{p.price.toLocaleString("en-IN")}</span>
            {p.originalPrice && <span className="ml-2 text-sm text-ink/50 line-through">₹{p.originalPrice.toLocaleString("en-IN")}</span>}
            {off > 0 && <span className="ml-2 text-sm text-forest">{off}% off</span>}</p>
        </div>
      </Link>
      <button aria-label={liked ? "Remove from wishlist" : "Add to wishlist"} aria-pressed={liked} onClick={() => setLiked(!liked)} className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-paper/90">
        <motion.span whileTap={{ scale: 1.3 }}><Heart size={18} className={liked ? "fill-forest text-forest" : "text-ink"} /></motion.span>
      </button>
    </motion.article>
  );
}
