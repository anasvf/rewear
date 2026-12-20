"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { loadOrders, Order, STEPS, inr } from "@/lib/orders";
export default function Orders() {
  const [list, setList] = useState<Order[] | null>(null);
  useEffect(() => setList(loadOrders()), []);
  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="font-serif text-4xl text-forest">My orders</h1>
      {list && !list.length && <p className="mt-6 rounded-3xl bg-paper p-8 text-center">No orders yet. <Link href="/shop" className="text-forest underline">Browse dresses</Link></p>}
      <ul className="mt-6 space-y-3">{list?.map(o => (
        <li key={o.id}><Link href={`/orders/view?id=${encodeURIComponent(o.id)}`} className="flex items-center justify-between rounded-3xl bg-paper p-5 shadow-soft">
          <span><span className="block font-serif text-lg">{o.title}</span><span className="text-sm text-ink/60">Order {o.id} · {inr(o.total)}</span></span>
          <span className="rounded-full bg-sage px-3 py-1 text-xs text-forest-dark">{STEPS[o.events.length - 1].label}</span></Link></li>))}</ul>
    </main>);
}
