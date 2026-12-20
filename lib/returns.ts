export const REASONS: Record<string, string> = {
  wrong_product: "Wrong product received", undisclosed_damage: "Damage that was not disclosed", major_stains: "Major stains",
  wrong_size_info: "Size information is incorrect", material_differs: "Material differs from the listing", quality_mismatch: "Significant quality mismatch" };
export const RSTATUS: Record<string, { label: string; desc: string }> = {
  submitted: { label: "Under review", desc: "We are comparing your evidence with the original listing." },
  approved: { label: "Return approved", desc: "We will arrange a reverse pickup. Keep the dress and tags unchanged." },
  rejected: { label: "Not approved", desc: "See the reason below. You can still contact us; your legal rights are not affected." },
  received: { label: "Return received", desc: "We are inspecting the returned dress." },
  refunded: { label: "Refund issued", desc: "Your refund has been processed to your original payment method." } };
export const isVideo = (p: string) => /\.(mp4|webm|mov)$/i.test(p);
