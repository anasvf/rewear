// SAMPLE DATA for development only. Real listings come from Supabase (Stage 2).
// Images are tinted placeholders: stock photos must never stand in for seller photos.
export type Grade = "A" | "B" | "C";
export interface Product {
  id: string; title: string; brand: string; category: string; size: string; colour: string;
  price: number; originalPrice?: number; grade: Grade; timesWorn: number; fabric: string;
  location: string; qualityChecked: boolean; seller: { name: string; rating: number; sales: number };
  listedOn: string; tint: string; measurements: Record<string, number>; defects: string[]; popularity: number; images?: string[]; video?: string;
}
export const categories = ["Casual Dresses","Party Wear","Traditional Wear","Western Wear","Kurti and Kurta Sets","Sarees","Gowns","Maxi Dresses","Mini Dresses","Wedding Wear","Office Wear","Tops and Shirts","Skirts","Co-ord Sets","Loungewear and Nightwear"];
export const gradeInfo: Record<Grade,{label:string;desc:string;cls:string}> = {
  A:{label:"Grade A · Like new",desc:"Worn 1–2 times. No damage, stains or fading.",cls:"bg-sage text-forest-dark"},
  B:{label:"Grade B · Good",desc:"Minor wear. No major damage. All defects disclosed.",cls:"bg-lilac text-ink"},
  C:{label:"Grade C · Fair",desc:"Visible wear or fading. Defects photographed.",cls:"bg-blush text-ink"},
};
const m = (b: number, w: number, h: number, s: number, l: number, sl: number) => ({ Bust: b, Waist: w, Hip: h, Shoulder: s, Length: l, Sleeve: sl });
const tints: Record<string, string> = { Cream: "#EFE6CF", Pink: "#F2D8D2", Grey: "#D9DCDA", Brown: "#E5D3C3", Blue: "#D5DBEE", Black: "#D9DCDA", Purple: "#DDD7EE" };
const sellers = [{ name: "Anjana R.", rating: 4.8, sales: 23 }, { name: "Meera K.", rating: 4.6, sales: 11 }, { name: "Sreelakshmi P.", rating: 4.9, sales: 41 }, { name: "Fathima N.", rating: 4.7, sales: 19 }];
const cities = ["Kochi", "Bengaluru", "Kozhikode", "Chennai", "Thrissur", "Malappuram"];
// SAMPLE catalogue for development. Photos in /public/samples are placeholders (see README) and must be replaced before going public.
const mk = (n: number, title: string, category: string, colour: string, size: string, price: number, original: number, grade: Grade, worn: number, fabric: string, qc: boolean, defects: string[] = []): Product => ({
  id: `s${n}`, title, brand: "Unbranded", category, size, colour, price, originalPrice: original, grade, timesWorn: worn, fabric, location: cities[n % 6], qualityChecked: qc,
  seller: sellers[n % 4], listedOn: `2026-12-${String(1 + (n % 19)).padStart(2, "0")}`, tint: tints[colour] ?? "#EFE6CF", measurements: m(34 + (n % 4) * 2, 28 + (n % 4) * 2, 36 + (n % 4) * 2, 14, 40, 15), defects, popularity: 50 + ((n * 37) % 50), images: [1,2,3,4,5,6,9,17,18,19].includes(n) ? [`${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/samples/s${n}.webp`] : undefined });
export const products: Product[] = [
  mk(1, "Ikat print peplum co-ord set", "Co-ord Sets", "Cream", "M", 1150, 2499, "A", 1, "Cotton", true),
  mk(2, "Floral wrap midi dress", "Casual Dresses", "Pink", "S", 990, 2799, "A", 2, "Viscose", false),
  mk(3, "Grey fleece hoodie and joggers set", "Loungewear and Nightwear", "Grey", "L", 780, 1999, "B", 6, "Fleece", false, ["Light pilling on cuffs"]),
  mk(4, "Soft cable-knit fleece lounge set", "Loungewear and Nightwear", "Brown", "M", 850, 2199, "A", 2, "Fleece", true),
  mk(5, "Denim corset-top wide-leg set", "Co-ord Sets", "Blue", "S", 1650, 3999, "A", 1, "Denim blend", true),
  mk(6, "Embroidered denim top and palazzo set", "Co-ord Sets", "Blue", "M", 1350, 3299, "B", 4, "Denim", false, ["Slight fading on the trousers"]),
  mk(7, "Light denim embroidered co-ord", "Co-ord Sets", "Blue", "L", 1200, 2999, "B", 5, "Denim", false, ["Minor fading at hem"]),
  mk(8, "Geometric print shirt and trouser set", "Co-ord Sets", "Brown", "M", 1050, 2599, "A", 2, "Crepe", true),
  mk(9, "Black embroidered kurti with pants", "Kurti and Kurta Sets", "Black", "M", 1450, 3499, "A", 1, "Georgette", true),
  mk(10, "Wine embroidered kurti set", "Kurti and Kurta Sets", "Purple", "L", 1300, 3199, "B", 3, "Rayon", false, ["Tiny loose thread near a button"]),
  mk(11, "Lavender striped fleece lounge set", "Loungewear and Nightwear", "Purple", "M", 820, 2099, "A", 2, "Fleece", false),
  mk(12, "Camel plush lounge set", "Loungewear and Nightwear", "Brown", "L", 900, 2299, "B", 5, "Plush fleece", false, ["Slight shedding"]),
  mk(13, "Ruffle-yoke tunic and wide trousers", "Co-ord Sets", "Brown", "M", 1250, 2899, "A", 1, "Cotton blend", true),
  mk(14, "Sky blue fleece lounge set", "Loungewear and Nightwear", "Blue", "S", 760, 1899, "A", 1, "Fleece", false),
  mk(15, "Butterfly print shirt and palazzo set", "Co-ord Sets", "Pink", "M", 980, 2399, "B", 3, "Cotton", false, ["Faint crease marks on shirt"]),
  mk(16, "Dusty pink hoodie fleece set", "Loungewear and Nightwear", "Pink", "M", 840, 2199, "A", 2, "Fleece", true),
  mk(17, "Black puff-sleeve top and trousers", "Office Wear", "Black", "M", 1500, 3599, "A", 2, "Crepe", true),
  mk(18, "Eyelet top and tiered floral skirt", "Skirts", "Black", "S", 1100, 2799, "A", 1, "Cotton", false),
  mk(19, "Black zip hoodie and wide-leg pants", "Western Wear", "Black", "M", 1350, 3199, "B", 4, "Fleece cotton", false, ["Light fading on pants"]),
  mk(20, "Beige zip hoodie and joggers set", "Western Wear", "Cream", "M", 1300, 3099, "A", 2, "Fleece cotton", true),
];
export const getProduct = (id: string) => products.find(p => p.id === id);

// SAMPLE PHOTOS: to show photos instead of illustrations, put images you own or have a licence for
// in /public/samples and list them here, for example: s1: ["/samples/s1-front.jpg"]
export const sampleImages: Record<string, string[]> = {};
products.forEach(p => { if (sampleImages[p.id]?.length) p.images = sampleImages[p.id]; });
export const isSample = (id: string) => /^s\d+$/.test(id);
