import { BoxesIcon, PackageIcon, PackageXIcon, TriangleAlertIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { isLow, isOut } from "../stock";


// Four totals at the top of the dashboard. products is null until it has loaded.
function SummaryCards({ products }) {
  const cards = [
    { label: "Products", count: products?.length, icon: PackageIcon },
    { label: "Units in stock", count: products?.reduce((sum, p) => sum + p.currentStock, 0), icon: BoxesIcon },
    { label: "Low stock", count: products?.filter(isLow).length, icon: TriangleAlertIcon, alert: "text-amber-700 dark:text-amber-400" },
    { label: "Out of stock", count: products?.filter(isOut).length, icon: PackageXIcon, alert: "text-red-700 dark:text-red-400" },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
      {cards.map(({ label, count, icon: Icon, alert }) => (
        <Card key={label}>
          <CardContent className="px-4">
            <p className="flex items-center justify-between gap-2 text-sm text-muted-foreground">
              {label} <Icon className="size-4" aria-hidden="true" />
            </p>
            {/* Colour the number only when there is something to act on */}
            <p className={"mt-1 text-2xl font-semibold tabular-nums sm:text-3xl " + (count > 0 && alert ? alert : "")}>
              {count?.toLocaleString() ?? "–"}
            </p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export default SummaryCards;
