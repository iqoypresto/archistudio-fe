import { BedDouble, CarFront, Package, ReceiptText, Soup } from "lucide-react";
import { financeColor } from "./manager-finance-display";

const ICONS = {
  MEAL: Soup,
  TRANSPORT_FUEL: CarFront,
  LODGING: BedDouble,
  MATERIAL_SUPPLIES: Package,
  OTHER: ReceiptText,
} as const;

export function ManagerFinanceCategoryIcon({ category }: { category: string }) {
  const Icon = ICONS[category as keyof typeof ICONS] ?? ReceiptText;
  return (
    <span className="manager-finance-category-icon" style={{ color: financeColor(category) }} aria-hidden="true">
      <Icon />
    </span>
  );
}
