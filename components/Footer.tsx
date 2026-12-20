import Link from "next/link";
import { categories } from "@/lib/sample-data";
const cols: [string, [string, string][]][] = [
  ["Shop", categories.slice(0, 6).map(c => [c, `/shop?category=${encodeURIComponent(c)}`])],
  ["Sell", [["Become a seller","/seller"],["Add a dress","/sell"],["Quality inspection","/#protection"]]],
  ["Help", [["Buyer protection","/#protection"],["Shipping and returns","/shop"],["Contact us","/shop"],["Terms","/shop"],["Privacy","/shop"]]],
];
export default function Footer() {
  return (
    <footer className="mt-24 bg-forest-dark px-4 py-12 text-cream">
      <div className="mx-auto grid max-w-7xl gap-10 md:grid-cols-4">
        <div><p className="font-serif text-2xl">REWEAR</p><p className="mt-2 text-sm text-cream/70">Pre-loved fashion. Verified quality. Protected shopping.</p></div>
        {cols.map(([h, links]) => <div key={h}><p className="font-medium">{h}</p><ul className="mt-3 space-y-2 text-sm text-cream/70">{links.map(([l, href]) => <li key={l}><Link href={href} className="hover:text-cream">{l}</Link></li>)}</ul></div>)}
      </div>
      <p className="mx-auto mt-10 max-w-7xl text-xs text-cream/50">© 2026 REWEAR. Sample data shown for development.</p>
    </footer>);
}
