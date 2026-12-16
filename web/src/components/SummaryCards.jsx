import { Card, CardContent } from "@/components/ui/card";

// Three totals at the top of the dashboard. products is null until it has loaded.
function SummaryCards({ products }) {
  const cards = [
    { label: "Products", count: products?.length },
    // Same rule as the API: strictly below the reorder level
    { label: "Low stock", count: products?.filter((p) => p.currentStock < p.reorderLevel).length, alert: "text-amber-700" },
    { label: "Out of stock", count: products?.filter((p) => p.currentStock === 0).length, alert: "text-red-700" },
  ];

  return (
    <div className="grid grid-cols-3 gap-2 sm:gap-4">
      {cards.map((card) => (
        <Card key={card.label}>
          <CardContent className="px-3 sm:px-4">
            <p className="text-xs text-muted-foreground sm:text-sm">{card.label}</p>
            {/* Colour the number only when there is something to act on */}
            <p className={"mt-1 text-2xl font-semibold tabular-nums sm:text-3xl " + (card.count > 0 && card.alert ? card.alert : "")}>
              {card.count ?? "–"}
            </p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export default SummaryCards;
