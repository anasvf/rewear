"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { products } from "@/lib/sample-data";

// hook: "own" = the photo already has a hanger and hook, "draw" = add a hook above the photo's hanger, "hanger" = add a hook and hanger behind the dress.
type Hook = "own" | "draw" | "hanger";
// SAMPLE photos with the background removed (see README). aspect = width / height, len = relative hanging length.
const ITEMS: { name: string; cat: string; src: string; aspect: number; len: number; hook: Hook }[] = [
  { name: "Boho ruffle dress", cat: "Casual Dresses", src: `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/rail/r1.webp`, aspect: 0.999, len: 0.92, hook: "own" },
  { name: "Red bow dress", cat: "Party Wear", src: `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/rail/r2.webp`, aspect: 0.486, len: 0.9, hook: "own" },
  { name: "Lace belted mini", cat: "Western Wear", src: `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/rail/r3.webp`, aspect: 0.994, len: 0.9, hook: "draw" },
  { name: "Sage satin midi", cat: "Maxi Dresses", src: `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/rail/r4.webp`, aspect: 0.536, len: 1.12, hook: "own" },
  { name: "Blue halter swing dress", cat: "Party Wear", src: `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/rail/r5.webp`, aspect: 0.841, len: 0.98, hook: "hanger" },
  { name: "Red sweetheart dress", cat: "Party Wear", src: `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/rail/r6.webp`, aspect: 0.963, len: 0.88, hook: "hanger" },
  { name: "Red retro party dress", cat: "Western Wear", src: `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/rail/r7.webp`, aspect: 0.844, len: 0.98, hook: "hanger" },
];
const HOOK = 26, RAIL_Y = 26;
const fromPrice = (cat: string) => { const l = products.filter(p => p.category === cat).map(p => p.price); return l.length ? `Pre-loved from ₹${Math.min(...l).toLocaleString("en-IN")}` : "Pre-loved and verified"; };

function Hanger({ w, arms }: { w: number; arms: boolean }) {
  const cx = w / 2, arm = 34;
  return (
    <svg width={w} height={HOOK + (arms ? arm : 6)} className="pointer-events-none absolute left-0" style={{ top: -HOOK }} aria-hidden>
      <defs><linearGradient id="woodg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#c8956a" /><stop offset="1" stopColor="#8a5a38" /></linearGradient></defs>
      <path d={`M${cx} ${HOOK} L${cx} ${HOOK - 9} Q${cx} ${HOOK - 20} ${cx + 8} ${HOOK - 20} Q${cx + 15} ${HOOK - 20} ${cx + 15} ${HOOK - 13}`} fill="none" stroke="#9aa0a6" strokeWidth="2.4" strokeLinecap="round" />
      {arms && <path d={`M${cx} ${HOOK + 2} L${w * 0.06} ${HOOK + arm - 5} Q${w * 0.02} ${HOOK + arm} ${w * 0.08} ${HOOK + arm} L${w * 0.92} ${HOOK + arm} Q${w * 0.98} ${HOOK + arm} ${w * 0.94} ${HOOK + arm - 5} Z`} fill="url(#woodg)" />}
    </svg>);
}

export default function HangingRail() {
  const [focus, setFocus] = useState<number | null>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [viewW, setViewW] = useState(1000);
  const box = useRef<HTMLDivElement>(null), scroller = useRef<HTMLDivElement>(null);
  const n = ITEMS.length, stageW = Math.max(viewW, 880), base = Math.min(215, Math.max(130, stageW * 0.16));
  useEffect(() => { const el = box.current; if (!el) return; const ro = new ResizeObserver(() => setViewW(el.clientWidth)); ro.observe(el); setViewW(el.clientWidth); return () => ro.disconnect(); }, []);
  useEffect(() => { if (focus !== null) scroller.current?.scrollTo({ left: (stageW - viewW) / 2, behavior: "smooth" }); }, [focus, stageW, viewW]);
  useEffect(() => {
    if (focus === null) return;
    const h = (e: KeyboardEvent) => { if (e.key === "Escape") setFocus(null); if (e.key === "ArrowRight") setFocus(f => Math.min(n - 1, (f ?? 0) + 1)); if (e.key === "ArrowLeft") setFocus(f => Math.max(0, (f ?? 0) - 1)); };
    window.addEventListener("keydown", h); return () => window.removeEventListener("keydown", h);
  }, [focus, n]);
  const it = focus === null ? null : ITEMS[focus];
  const fH = it ? base * it.len : 0, fScale = it ? Math.min(3, 400 / fH) : 1;
  const onMove = (e: React.PointerEvent) => { if (focus === null || !box.current) return; const r = box.current.getBoundingClientRect(); setTilt({ x: ((e.clientX - r.left) / r.width) * 2 - 1, y: ((e.clientY - r.top) / r.height) * 2 - 1 }); };

  return (
    <section aria-label="Walk the rail" className="mx-auto max-w-7xl px-4 py-10">
      <h2 className="font-serif text-3xl text-forest">Walk the rail</h2>
      <p className="mt-1 text-sm text-ink/70">{focus === null ? "Tap a dress to bring it forward. Sample photos for demonstration." : "Move your pointer to turn it. Use the arrows or keys to change dress."}</p>
      <div ref={box} onPointerMove={onMove} onPointerLeave={() => setTilt({ x: 0, y: 0 })} className="relative mt-5 h-[640px] overflow-hidden rounded-[2rem] shadow-soft"
        style={{ background: "radial-gradient(ellipse at 50% 18%, #fffdf8 0%, #f3ecdc 60%, #e9dfca 100%)" }}>
        <div ref={scroller} className="absolute inset-0 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" style={{ overflowY: "hidden" }}>
          <div className="relative h-full" style={{ width: stageW, perspective: 1400 }}>
            <motion.div animate={{ opacity: focus === null ? 1 : 0.25 }} className="absolute inset-0">
              <div className="absolute inset-x-6 h-[7px] rounded-full bg-gradient-to-b from-[#f7f7f5] via-[#b9bcc0] to-[#777b80] shadow-[0_7px_10px_rgba(0,0,0,.16)]" style={{ top: RAIL_Y }} />
              <span className="absolute left-3 h-5 w-3 rounded-sm bg-gradient-to-b from-[#e8e8e6] to-[#8b8f94]" style={{ top: RAIL_Y - 6 }} /><span className="absolute right-3 h-5 w-3 rounded-sm bg-gradient-to-b from-[#e8e8e6] to-[#8b8f94]" style={{ top: RAIL_Y - 6 }} />
            </motion.div>
            {it && <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="pointer-events-none absolute rounded-[50%] bg-black/25 blur-xl" style={{ left: "50%", x: "-50%", top: RAIL_Y + 30 + fH * fScale, width: fH * fScale * 0.7, height: 26 }} />}
            {ITEMS.map((g, i) => {
              const rel = focus === null ? 0 : i - focus, isF = focus === i, h = base * g.len, W = h * g.aspect, top = g.hook === "own" ? RAIL_Y - 2 : RAIL_Y + HOOK - 3;
              const pos = `${((i + 0.5) / n) * 100}%`;
              const animate = focus === null ? { left: pos, y: 0, scale: 1, opacity: 1, filter: "blur(0px)" } : isF ? { left: "50%", y: 26, scale: fScale, opacity: 1, filter: "blur(0px)" } : { left: `${50 + rel * 17}%`, y: 0, scale: 0.7, opacity: 0.5, filter: "blur(6px)" };
              return (
                <motion.button key={g.name} data-sound="whoosh" aria-label={isF ? `${g.name}, selected` : `Bring ${g.name} forward`} onClick={() => setFocus(i)}
                  className="absolute cursor-pointer" style={{ top, width: W, height: h, x: "-50%", transformOrigin: "50% 0", zIndex: isF ? 5 : 1 }}
                  initial={{ left: pos }} animate={animate} transition={{ type: "spring", stiffness: 100, damping: 21 }}>
                  <motion.div className="relative h-full w-full" style={{ transformOrigin: "50% 0", transformPerspective: 900, filter: "drop-shadow(8px 12px 9px rgba(60,45,25,.25))" }}
                    animate={isF ? { rotateY: tilt.x * 16, rotateX: -tilt.y * 5, rotate: 0 } : { rotateY: 0, rotateX: 0, rotate: [-1.5, 1.5, -1.5] }}
                    transition={isF ? { type: "spring", stiffness: 70, damping: 14 } : { duration: 5, repeat: Infinity, ease: "easeInOut", delay: i * 0.6 }}>
                    {g.hook !== "own" && <div className="absolute inset-y-0" style={{ left: W * 0.15, width: W * 0.7 }}><Hanger w={W * 0.7} arms={g.hook === "hanger"} /></div>}
                    <img src={g.src} alt="" draggable={false} className="relative block h-full w-full select-none" />
                  </motion.div>
                </motion.button>);
            })}
          </div>
        </div>
        {focus === null && <div className="absolute inset-x-0 bottom-5 text-center"><Link href="/shop" className="rounded-full bg-forest px-6 py-2.5 text-sm text-cream hover:bg-forest-dark">Browse all dresses</Link></div>}
        {it && focus !== null && <>
          <button aria-label="Close" onClick={() => setFocus(null)} className="absolute right-4 top-4 z-10 flex items-center gap-1 text-xs tracking-widest">CLOSE <X size={14} /></button>
          <button aria-label="Previous dress" disabled={focus === 0} onClick={() => setFocus(focus - 1)} className="absolute left-4 top-1/2 z-10 grid h-10 w-10 place-items-center rounded-full bg-paper shadow-soft disabled:opacity-30"><ChevronLeft /></button>
          <button aria-label="Next dress" disabled={focus === n - 1} onClick={() => setFocus(focus + 1)} className="absolute right-4 top-1/2 z-10 grid h-10 w-10 place-items-center rounded-full bg-paper shadow-soft disabled:opacity-30"><ChevronRight /></button>
          <motion.div key={focus} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="absolute inset-x-0 bottom-4 z-10 text-center" aria-live="polite">
            <p className="text-sm font-semibold uppercase tracking-[0.2em]">{it.name}</p><p className="text-xs text-ink/60">{it.cat} · {fromPrice(it.cat)}</p>
            <Link href={`/shop?category=${encodeURIComponent(it.cat)}`} className="mt-3 inline-block rounded-full bg-forest px-6 py-2.5 text-sm text-cream hover:bg-forest-dark">Shop {it.cat.toLowerCase()}</Link>
          </motion.div></>}
      </div>
    </section>);
}
