import { useEffect, useState } from "react";
import { CircleCheckBigIcon, MoreHorizontalIcon, PencilIcon, PlusIcon, Trash2Icon } from "lucide-react";
import { request } from "../api";
import { isOut } from "../stock";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import ErrorMessage from "./ErrorMessage";
import StockBadge from "./StockBadge";

// Most urgent first: out of stock, then the lowest share of the reorder level
const urgency = (p) => (isOut(p) ? -1 : p.currentStock / p.reorderLevel);

// One low product as a card: how far below its reorder level it is, and the next step (record stock)
function LowStockCard({ product, onSelect, onEdit, onDelete }) {
  const shortBy = product.reorderLevel - product.currentStock;
  const percent = Math.min(100, (product.currentStock / product.reorderLevel) * 100);
  const out = isOut(product);

  return (
    <Card className="gap-4">
      <CardHeader>
        <CardTitle className="truncate"><h2 className="truncate">{product.name}</h2></CardTitle>
        <CardDescription className="truncate">{product.sku} · {product.categoryName}</CardDescription>
        <CardAction>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon-lg" className="-mt-1 -mr-2" aria-label={"More actions for " + product.name}>
              <MoreHorizontalIcon />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onSelect={() => onEdit(product)}><PencilIcon /> Edit</DropdownMenuItem>
            <DropdownMenuItem variant="destructive" onSelect={() => onDelete(product)}><Trash2Icon /> Delete</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        </CardAction>
      </CardHeader>

      <CardContent className="space-y-2">
        <div className="flex items-end justify-between gap-2">
          <p>
            <span className="text-3xl font-semibold tabular-nums">{product.currentStock}</span>
            <span className="text-muted-foreground"> / {product.reorderLevel} reorder level</span>
          </p>
          <StockBadge product={product} />
        </div>
        {/* Bar = stock as a share of the reorder level; the numbers above say the same in words */}
        <div className="h-2 overflow-hidden rounded-full bg-muted" aria-hidden="true">
          <div className={"h-full rounded-full " + (out ? "bg-red-500" : "bg-amber-500")} style={{ width: percent + "%" }} />
        </div>
        <p className="text-sm text-muted-foreground">
          Short by <span className="font-medium text-foreground tabular-nums">{shortBy}</span> to reach the reorder level
        </p>
      </CardContent>

      <CardFooter>
        {/* The task on this page is restocking, so that is the main button */}
        <Button variant="outline" className="h-10 w-full" aria-label={"Record stock for " + product.name} onClick={() => onSelect(product.id)}>
          <PlusIcon data-icon="inline-start" /> Record stock
        </Button>
      </CardFooter>
    </Card>
  );
}

// Products below their reorder level, as cards sorted by urgency
function LowStockView({ version, onSelect, onEdit, onDelete }) {
  const [products, setProducts] = useState(null); // null = still loading
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0); // "Try again" adds 1, which reloads

  // Load when the view opens, after any add/edit/delete (version), and on "Try again"
  useEffect(() => {
    async function loadLowStock() {
      setError("");
      try {
        setProducts(await request("/products/low-stock"));
      } catch (err) {
        setError(err.message);
      }
    }

    loadLowStock();
  }, [attempt, version]);

  if (error) return <ErrorMessage message={error} onRetry={() => setAttempt(attempt + 1)} />;

  if (products === null) {
    return (
      <div role="status" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <span className="sr-only">Loading...</span>
        {[1, 2, 3].map((i) => <Skeleton key={i} className="h-60 rounded-xl" />)}
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <Empty className="bg-card py-12 ring-1 ring-foreground/10">
        <EmptyHeader>
          <EmptyMedia variant="icon"><CircleCheckBigIcon /></EmptyMedia>
          <EmptyTitle>Nothing is low on stock</EmptyTitle>
          <EmptyDescription>Every product is at or above its reorder level.</EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }

  const sorted = [...products].sort((a, b) => urgency(a) - urgency(b));
  const outCount = products.filter(isOut).length;

  return (
    <div className="space-y-4">
      <p className="text-muted-foreground">
        {products.length} product{products.length === 1 ? "" : "s"} below the reorder level
        {outCount > 0 && <> · <span className="text-red-700 dark:text-red-400">{outCount} out of stock</span></>}. Most urgent first.
      </p>
      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {sorted.map((p) => (
          <li key={p.id} className="grid">
            <LowStockCard product={p} onSelect={onSelect} onEdit={onEdit} onDelete={onDelete} />
          </li>
        ))}
      </ul>
    </div>
  );
}

export default LowStockView;
