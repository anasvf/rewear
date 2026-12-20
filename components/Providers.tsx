"use client";
import { createContext, useContext, useEffect, useState } from "react";
import { MotionConfig } from "framer-motion";
import { ensure, loadMuted, play, setMuted, Sfx } from "@/lib/sound";
const Ctx = createContext({ muted: false, toggle: () => {} });
export const useSound = () => useContext(Ctx);
export default function Providers({ children }: { children: React.ReactNode }) {
  const [muted, setM] = useState(false);
  useEffect(() => {
    setM(loadMuted());
    // One soft tick for any button or link; elements can pick another sound with data-sound="pop|whoosh|none".
    const h = (e: MouseEvent) => { ensure(); const el = (e.target as HTMLElement).closest?.("[data-sound], a, button") as HTMLElement | null; if (el) play((el.dataset.sound as Sfx) ?? "tick"); };
    document.addEventListener("click", h); return () => document.removeEventListener("click", h);
  }, []);
  const toggle = () => { const m = !muted; setMuted(m); setM(m); if (!m) play("pop"); };
  return <MotionConfig reducedMotion="user"><Ctx.Provider value={{ muted, toggle }}>{children}</Ctx.Provider></MotionConfig>;
}
