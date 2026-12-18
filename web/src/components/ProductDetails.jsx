import { useEffect, useState } from "react";
import { PencilIcon, Trash2Icon } from "lucide-react";
import { API } from "../api";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import ErrorMessage from "./ErrorMessage";
import ListSkeleton from "./ListSkeleton";
import MovementForm from "./MovementForm";
import MovementHistory from "./MovementHistory";
import StockBadge from "./StockBadge";

// One product with its stock, the movement form, the movement history, and Edit/Delete.
// version changes after an edit elsewhere (the dialog lives in App), which reloads the details.
// Going back is done with the breadcrumb in the top bar (App).
function ProductDetails({ id, version: outsideVersion, onEdit, onDelete }) {
  const [details, setDetails] = useState(null);
  const [error, setError] = useState("");
  const [version, setVersion] = useState(0); // adding 1 reloads the details

  // Load when the page opens, after a movement is saved, and on "Try again"
  useEffect(() => {
    async function loadDetails() {
      try {
        const response = await fetch(API + "/products/" + id);
        if (!response.ok) throw new Error("Status " + response.status);
        setDetails(await response.json());
        setError("");
      } catch (err) {
        console.error("Failed to load product", id, err); // for the developer
        setError("Cannot load this product."); // for the user
      }
    }

    loadDetails();
  }, [id, version, outsideVersion]);

  const reload = () => setVersion((v) => v + 1);
  const product = details?.product;

  return (
    <div className="space-y-4">
      {error && <ErrorMessage message={error} onRetry={reload} />}
      {!error && !details && <ListSkeleton />}

      {!error && details && (
        <>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h1 className="flex flex-wrap items-center gap-x-3 gap-y-1 text-2xl font-semibold tracking-tight">
                {product.name} <StockBadge product={product} />
              </h1>
              <p className="mt-1 text-sm text-muted-foreground">SKU {product.sku} · {product.categoryName}</p>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" className="h-10" onClick={() => onEdit(product)}>
                <PencilIcon data-icon="inline-start" /> Edit
              </Button>
              <Button variant="destructive" className="h-10" onClick={() => onDelete(product)}>
                <Trash2Icon data-icon="inline-start" /> Delete
              </Button>
            </div>
          </div>

          <div className="grid items-start gap-4 lg:grid-cols-3">
            <div className="space-y-4">
              <Card>
                <CardContent>
                  <dl className="grid grid-cols-2">
                    <div>
                      <dt className="text-muted-foreground">Current stock</dt>
                      <dd className="mt-1 text-3xl font-semibold tabular-nums">{product.currentStock}</dd>
                    </div>
                    <div>
                      <dt className="text-muted-foreground">Reorder level</dt>
                      <dd className="mt-1 text-3xl font-semibold tabular-nums">{product.reorderLevel}</dd>
                    </div>
                  </dl>
                </CardContent>
              </Card>
              {/* After saving, MovementForm asks for a reload to refresh stock and history */}
              <MovementForm productId={id} onSaved={reload} />
            </div>
            <div className="lg:col-span-2">
              <MovementHistory movements={details.movements} />
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default ProductDetails;
