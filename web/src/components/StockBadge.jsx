import { Badge } from "@/components/ui/badge";

// Warning label for a product; shows nothing when the stock is fine
function StockBadge({ product }) {
  if (product.currentStock === 0) return <Badge className="bg-red-100 text-red-800">Out of stock</Badge>;
  // Same rule as the API: strictly below the reorder level
  if (product.currentStock < product.reorderLevel) return <Badge className="bg-amber-100 text-amber-900">Low stock</Badge>;
  return null;
}

export default StockBadge;
