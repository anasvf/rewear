import { Grade, gradeInfo } from "@/lib/sample-data";
export default function ConditionBadge({ grade }: { grade: Grade }) {
  const g = gradeInfo[grade];
  return <span className={`inline-block rounded-full px-3 py-1 text-xs font-medium ${g.cls}`}>{g.label}</span>;
}
