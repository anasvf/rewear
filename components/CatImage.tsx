import { products } from "@/lib/sample-data";
import DressArt from "./DressArt";
const colours = ["Green", "Pink", "Blue", "Purple", "Red", "Cream"], tints = ["#CFE0D0", "#F2D8D2", "#DDD7EE"];
// Shows a sample photo for the category when one exists, otherwise a drawn illustration.
export default function CatImage({ category, pick = 0 }: { category: string; pick?: number }) {
  const list = products.filter(p => p.category === category && p.images?.length);
  if (list.length) return <img src={list[pick % list.length].images![0]} alt="" loading="lazy" className="h-full w-full object-cover object-top" />;
  return <DressArt category={category} colour={colours[category.length % 6]} tint={tints[category.length % 3]} />;
}
