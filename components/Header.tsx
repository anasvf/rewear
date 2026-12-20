"use client";
import Link from "next/link";
import { Volume2, VolumeX, Package, ShoppingBag, Search, User } from "lucide-react";
import { useAuth } from "./AuthProvider";
import { useSound } from "./Providers";
const tabs = ["Casual Dresses","Party Wear","Traditional Wear","Sarees","Gowns","Wedding Wear","Office Wear","Loungewear and Nightwear","Co-ord Sets"];
export default function Header() {
  const { user, signOut } = useAuth();
  const { muted, toggle } = useSound();
  return (
    <header className="sticky top-0 z-30 bg-paper/95 backdrop-blur">
      <div className="bg-forest-dark text-xs text-cream">
        <div className="mx-auto flex max-w-7xl justify-between px-4 py-1.5">
          <span>Verified pre-loved fashion</span>
          <span className="flex gap-4"><Link href="/#protection">Buyer protection</Link><Link href="/#how">How it works</Link><Link href="/shop">Help</Link></span>
        </div>
      </div>
      <div className="border-b border-forest/10">
        <div className="mx-auto flex max-w-7xl items-center gap-6 px-4 py-3">
          <Link href="/" className="font-serif text-2xl font-semibold tracking-tight text-forest">REWEAR</Link>
          <form action={`${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/shop`} className="relative hidden max-w-xl flex-1 md:block">
            <Search size={16} className="absolute left-4 top-2.5 text-ink/50" />
            <input name="q" placeholder="Search dresses, brands and more" aria-label="Search" className="w-full rounded-full bg-cream py-2 pl-10 pr-3 text-sm" />
          </form>
          <div className="ml-auto flex items-center gap-4 text-sm">
            <button data-sound="none" onClick={toggle} aria-label={muted ? "Turn sound on" : "Turn sound off"} aria-pressed={!muted} className="grid h-8 w-8 place-items-center rounded-full hover:bg-sage">{muted ? <VolumeX size={18} /> : <Volume2 size={18} />}</button>
            {user ? <button onClick={signOut} className="flex items-center gap-1"><User size={18} /><span className="hidden lg:inline">Log out</span></button> : <Link href="/login" className="flex items-center gap-1"><User size={18} /><span className="hidden lg:inline">Log in</span></Link>}
            <Link href="/orders" className="flex items-center gap-1"><Package size={18} /><span className="hidden lg:inline">Orders</span></Link>
            <Link href="/shop" className="flex items-center gap-1"><ShoppingBag size={18} /><span className="hidden lg:inline">Cart</span></Link>
            <Link href="/seller" className="rounded-full bg-forest px-4 py-2 text-cream hover:bg-forest-dark">Sell your dress</Link>
          </div>
        </div>
        <nav aria-label="Categories" className="mx-auto flex max-w-7xl gap-6 overflow-x-auto px-4 pb-2 text-sm">
          <Link href="/shop" className="shrink-0 font-medium text-forest">All</Link>
          {tabs.map(t => <Link key={t} href={`/shop?category=${encodeURIComponent(t)}`} className="shrink-0 hover:text-forest">{t}</Link>)}
          <Link href="/shop" className="shrink-0 text-forest">More</Link>
        </nav>
      </div>
    </header>
  );
}
