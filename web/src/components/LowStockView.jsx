import { useEffect, useState } from "react";
import { API } from "../api";
import ErrorMessage from "./ErrorMessage";
import ListSkeleton from "./ListSkeleton";
import ProductList from "./ProductList";

// Products below their reorder level
function LowStockView({ onSelect }) {
  const [products, setProducts] = useState(null); // null = still loading
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0); // "Try again" adds 1, which reloads

  // Load when the view opens, and again on "Try again"
  useEffect(() => {
    async function loadLowStock() {
      setError("");
      try {
        const response = await fetch(API + "/products/low-stock");
        // fetch does not throw on 4xx/5xx, so check it ourselves
        if (!response.ok) throw new Error("Status " + response.status);
        setProducts(await response.json());
      } catch (err) {
        console.error("Failed to load low stock:", err); // for the developer
        setError("Cannot load low-stock products."); // for the user
      }
    }

    loadLowStock();
  }, [attempt]);

  if (error) return <ErrorMessage message={error} onRetry={() => setAttempt(attempt + 1)} />;
  if (products === null) return <ListSkeleton />;

  return (
    <ProductList
      products={products}
      onSelect={onSelect}
      emptyTitle="Nothing is low on stock"
      emptyText="Every product is at or above its reorder level."
    />
  );
}

export default LowStockView;
