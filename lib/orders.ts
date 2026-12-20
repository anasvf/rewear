import type { Product } from "./sample-data";
// Fees are configurable here. Platform fee is charged to the buyer; shipping is free on larger orders.
export const SHIPPING_FEE = 79, FREE_SHIPPING_ABOVE = 2000, FEE_RATE = 0.05, FEE_MIN = 19;
export const inr = (n: number) => "₹" + n.toLocaleString("en-IN");
export function breakdown(price: number) {
  const shipping = price >= FREE_SHIPPING_ABOVE ? 0 : SHIPPING_FEE;
  const fee = Math.max(FEE_MIN, Math.round(price * FEE_RATE));
  return { price, shipping, fee, total: price + shipping + fee };
}
export const STEPS = [
  { label: "Order placed", desc: "We have your order and payment." },
  { label: "Seller preparing", desc: "The seller is packing your dress and adding a security seal." },
  { label: "Shipped", desc: "Your parcel is with the courier." },
  { label: "Out for delivery", desc: "Keep your delivery OTP ready." },
  { label: "Delivered", desc: "Your parcel has arrived." },
  { label: "Inspection window", desc: "You have 24 hours to report a wrong item, undisclosed damage or a size mismatch." },
  { label: "Completed", desc: "The inspection window has closed. The seller is paid." },
];
export interface Address { name: string; phone: string; line: string; city: string; state: string; pincode: string }
export interface Order {
  id: string; productId: string; title: string; brand: string; size: string; category: string; colour: string; tint: string; image?: string;
  price: number; shipping: number; fee: number; total: number; address: Address; placedAt: string;
  events: { step: number; at: string }[]; deliveryOtp: string; trackingId: string; sealId: string; courier: string;
}
const KEY = "rewear_orders_demo";
export const loadOrders = (): Order[] => { try { return JSON.parse(localStorage.getItem(KEY) ?? "[]"); } catch { return []; } };
const save = (o: Order[]) => { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch {} };
export const getOrder = (id: string) => loadOrders().find(o => o.id === id);
const rnd = (n: number) => String(Math.floor(Math.random() * 10 ** n)).padStart(n, "0");
export function createOrder(p: Product, address: Address): Order {
  const b = breakdown(p.price), now = new Date().toISOString();
  const o: Order = { id: "RW" + Date.now().toString().slice(-8), productId: p.id, title: p.title, brand: p.brand, size: p.size, category: p.category, colour: p.colour, tint: p.tint, image: p.images?.[0],
    ...b, address, placedAt: now, events: [{ step: 0, at: now }], deliveryOtp: rnd(4), trackingId: "RWT" + rnd(9), sealId: "SEAL-" + rnd(6), courier: "Demo Courier" };
  save([o, ...loadOrders()]); return o;
}
export function advanceOrder(id: string) {
  const all = loadOrders(), o = all.find(x => x.id === id);
  if (o && o.events.length < STEPS.length) { o.events.push({ step: o.events.length, at: new Date().toISOString() }); save(all); }
  return all.find(x => x.id === id);
}
