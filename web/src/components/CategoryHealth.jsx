import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { isLow, isOut } from "../stock";

// Bar colours, one per stock state. The numbers are always written out too, so colour is never the only cue.
const STATES = [
  { key: "ok", label: "In stock", bar: "bg-emerald-500" },
  { key: "low", label: "Low", bar: "bg-amber-500" },
  { key: "out", label: "Out", bar: "bg-red-500" },
];

// Dashboard card: for each category, how many products are fine, low or out of stock
function CategoryHealth({ products }) {
  // Group products by category name: { Tools: { ok, low, out, units } }
  const groups = {};
  for (const p of products ?? []) {
    const g = (groups[p.categoryName] ??= { ok: 0, low: 0, out: 0, units: 0 });
    g[isOut(p) ? "out" : isLow(p) ? "low" : "ok"] += 1;
    g.units += p.currentStock;
  }
  const rows = Object.entries(groups).sort(([a], [b]) => a.localeCompare(b));

  return (
    <Card>
      <CardHeader>
        <CardTitle><h2>Stock health by category</h2></CardTitle>
        <CardDescription className="flex flex-wrap gap-x-4 gap-y-1">
          {STATES.map((s) => (
            <span key={s.key} className="inline-flex items-center gap-1.5">
              <span className={"size-2.5 rounded-full " + s.bar} aria-hidden="true" /> {s.label}
            </span>
          ))}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {products === null ? (
          <div className="space-y-4">{[1, 2, 3].map((i) => <Skeleton key={i} className="h-8 w-full" />)}</div>
        ) : rows.length === 0 ? (
          <p className="text-muted-foreground">No products yet.</p>
        ) : (
          <ul className="space-y-4">
            {rows.map(([name, g]) => {
              const total = g.ok + g.low + g.out;
              return (
                <li key={name}>
                  <div className="mb-1.5 flex flex-wrap items-baseline justify-between gap-x-3 text-sm">
                    <span className="font-medium">{name}</span>
                    <span className="text-muted-foreground tabular-nums">
                      {total} products · {g.units.toLocaleString()} units
                      {g.low > 0 && <span className="text-amber-700 dark:text-amber-400"> · {g.low} low</span>}
                      {g.out > 0 && <span className="text-red-700 dark:text-red-400"> · {g.out} out</span>}
                    </span>
                  </div>
                  {/* Hidden from screen readers: the line above already says the same in words */}
                  <div className="flex h-2 gap-0.5 overflow-hidden rounded-full bg-muted" aria-hidden="true">
                    {STATES.map((s) => g[s.key] > 0 && (
                      <div key={s.key} className={s.bar} style={{ width: (g[s.key] / total) * 100 + "%" }} />
                    ))}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}

export default CategoryHealth;
