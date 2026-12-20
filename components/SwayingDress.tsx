"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
export const hem = (w: number, c: number) => `M41 44 L59 44 L63 74 L${84 + w} 128 Q50 ${c} ${16 - w} 128 L37 74 Z`;

export function SwayingDress({ colour, delay = 0, size = 84 }: { colour: string; delay?: number; size?: number }) {
  return (
    <motion.svg viewBox="0 0 100 150" width={size} height={size * 1.5} aria-hidden style={{ transformOrigin: "50% 4%" }}
      animate={{ rotate: [-4, 4, -4] }} transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut", delay }}>
      <path d="M50 20 L50 13 Q50 6 57 6 Q63 6 63 12" fill="none" stroke="#1D2420" strokeWidth="2" strokeLinecap="round" opacity=".6" />
      <path d="M50 20 L14 42 L86 42 Z" fill="none" stroke="#1D2420" strokeWidth="2" strokeLinejoin="round" opacity=".6" />
      <motion.path fill={colour} d={hem(0, 134)} animate={{ d: [hem(0, 134), hem(5, 140), hem(-4, 131), hem(0, 134)] }} transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut", delay }} />
      <path d="M41 44 L59 44 L61 58 L39 58 Z" fill="#fff" opacity=".2" />
    </motion.svg>);
}

const items: [string, string][] = [["Casual Dresses", "#2F6B52"], ["Party Wear", "#8E2A3A"], ["Gowns", "#8E7BC4"], ["Sarees", "#C9A24B"], ["Kurti and Kurta Sets", "#D98FA0"], ["Co-ord Sets", "#3E5C9A"], ["Loungewear and Nightwear", "#7FA38A"]];
export function ClothesRail() {
  return (
    <section aria-label="Browse the rail" className="mx-auto max-w-7xl px-4 pt-2">
      <div className="overflow-x-auto"><div className="relative mx-auto flex min-w-[720px] justify-between px-6 pt-[10px]">
        <span className="absolute inset-x-0 top-[14px] h-1 rounded-full bg-forest/30" />
        {items.map(([c, col], i) => (
          <Link key={c} href={`/shop?category=${encodeURIComponent(c)}`} data-sound="whoosh" className="flex flex-col items-center">
            <motion.span whileHover={{ scale: 1.08 }} className="block"><SwayingDress colour={col} delay={i * 0.5} /></motion.span>
            <span className="mt-1 max-w-[90px] text-center text-xs">{c}</span></Link>))}
      </div></div>
    </section>);
}

const cols = ["#2F6B52", "#D98FA0", "#3E5C9A", "#8E7BC4", "#C9A24B", "#8E2A3A"];
export function DressRain() {
  const [on, setOn] = useState(true);
  const list = useMemo(() => Array.from({ length: 16 }, (_, i) => ({ x: Math.random() * 100, d: Math.random() * 1.2, t: 2.6 + Math.random() * 1.6, r: (Math.random() - 0.5) * 160, s: 18 + Math.random() * 18, c: cols[i % cols.length] })), []);
  useEffect(() => { const t = setTimeout(() => setOn(false), 5200); return () => clearTimeout(t); }, []);
  if (!on) return null;
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-40 overflow-hidden">
      {list.map((it, i) => <motion.svg key={i} viewBox="0 0 100 150" width={it.s} height={it.s * 1.5} className="absolute" style={{ left: `${it.x}%`, top: -60 }}
        initial={{ y: 0, rotate: 0, opacity: 1 }} animate={{ y: "110vh", rotate: it.r, opacity: [1, 1, 0] }} transition={{ duration: it.t, delay: it.d, ease: "easeIn" }}><path d={hem(0, 134)} fill={it.c} /></motion.svg>)}
    </div>);
}
