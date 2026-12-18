import { Badge } from "@/components/ui/badge";
import { isLow, isOut } from "../stock";

// Warning label for a product; shows nothing when the stock is fine
function StockBadge({ product }) {
  if (isOut(product)) return <Badge className="bg-red-100 text-red-800 dark:bg-red-500/15 dark:text-red-300">Out of stock</Badge>;
  if (isLow(product)) return <Badge className="bg-amber-100 text-amber-900 dark:bg-amber-500/15 dark:text-amber-300">Low stock</Badge>;
  return null;
}

export default StockBadge;
