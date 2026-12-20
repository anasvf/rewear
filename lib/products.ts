import { supabase } from "./supabase";
import { Product, Grade } from "./sample-data";
export function mapRow(r: any): Product {
  return { id: r.id, title: r.title, brand: r.brand, category: r.category, size: r.size, colour: r.colour, price: r.price,
    originalPrice: r.original_price ?? undefined, grade: r.grade as Grade, timesWorn: r.times_worn, fabric: r.fabric ?? "", location: r.location ?? "",
    qualityChecked: false, seller: { name: r.seller_name ?? "REWEAR seller", rating: 0, sales: 0 }, listedOn: String(r.created_at).slice(0, 10), tint: "#E9E2D0",
    measurements: {}, defects: r.defects ? [r.defects] : [], popularity: 0, images: r.image_urls ?? [], video: r.video_url ?? undefined };
}
export async function fetchListings(): Promise<Product[]> {
  if (!supabase) return [];
  const { data } = await supabase.from("products").select("*").eq("status", "active").order("created_at", { ascending: false });
  return (data ?? []).map(mapRow);
}
export async function fetchListing(id: string): Promise<Product | null> {
  if (!supabase || !/^[0-9a-f-]{36}$/.test(id)) return null;
  const { data } = await supabase.from("products").select("*").eq("id", id).maybeSingle();
  return data ? mapRow(data) : null;
}
