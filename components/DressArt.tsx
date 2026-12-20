// Original vector illustrations used as SAMPLE images only. Real listings show seller photos.
const col: Record<string, string> = { Green: "#2F6B52", Pink: "#D98FA0", Blue: "#3E5C9A", Cream: "#E3D3AE", Purple: "#8E7BC4", Black: "#2B2B2B", Red: "#8E2A3A", Yellow: "#E8C547", Grey: "#8A8F94", Brown: "#8B5E45", White: "#F1EEE6" };
const shape = (cat: string) => {
  if (/Saree/.test(cat)) return "M70 40 L130 40 L140 120 L170 250 L60 250 L90 130 Z M70 40 L150 110 L140 130 L60 60 Z";
  if (/Gown|Wedding/.test(cat)) return "M82 40 L118 40 L124 110 L180 250 L20 250 L76 110 Z";
  if (/Mini/.test(cat)) return "M82 40 L118 40 L124 95 L155 160 L45 160 L76 95 Z";
  if (/Kurti|Traditional/.test(cat)) return "M78 40 L122 40 L132 70 L128 190 L136 250 L100 235 L64 250 L72 190 L68 70 Z";
  if (/Tops/.test(cat)) return "M78 40 L122 40 L146 70 L128 90 L124 150 L76 150 L72 90 L54 70 Z";
  if (/Skirts/.test(cat)) return "M76 60 L124 60 L150 200 L50 200 Z";
  if (/Co-ord|Office/.test(cat)) return "M78 40 L122 40 L132 70 L124 130 L76 130 L68 70 Z M72 140 L128 140 L150 230 L50 230 Z";
  return "M82 40 L118 40 L124 100 L150 250 L50 250 L76 100 Z";
};
export default function DressArt({ category, colour, tint, className = "" }: { category: string; colour: string; tint: string; className?: string }) {
  const fill = col[colour] ?? "#2F6B52";
  return (
    <svg viewBox="0 0 200 270" role="img" aria-label={`${colour} ${category} illustration`} className={`h-full w-full ${className}`} preserveAspectRatio="xMidYMid slice">
      <rect width="200" height="270" fill={tint} />
      <circle cx="100" cy="130" r="95" fill="#fff" opacity=".35" />
      <path d="M100 14 q0 -8 8 -8 M100 14 L100 26 M100 26 L60 44 M100 26 L140 44" stroke="#1D2420" strokeWidth="2" fill="none" opacity=".5" />
      <path d={shape(category)} fill={fill} />
      <path d={shape(category)} fill="url(#g)" opacity=".25" />
      <defs><linearGradient id="g" x1="0" x2="1"><stop offset="0" stopColor="#fff" /><stop offset="1" stopColor="#000" /></linearGradient></defs>
    </svg>
  );
}
