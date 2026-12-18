import { useEffect, useState } from "react";
import { PlusIcon } from "lucide-react";
import { request } from "../api";
import { Button } from "@/components/ui/button";
import CategoryFilter from "./CategoryFilter";
import ErrorMessage from "./ErrorMessage";
import ListSkeleton from "./ListSkeleton";
import ProductList from "./ProductList";
import SearchBox from "./SearchBox";

// Every product, filtered by the API (name/SKU text + category), with Add/Edit/Delete.
// The add/edit/delete dialogs live in App; version changes after any of them, which reloads the list.
function ProductsPage({ initialCategoryId = "", categories, version, onSelect, onAdd, onEdit, onDelete }) {
  const [products, setProducts] = useState([]);
  const [name, setName] = useState("");             // search text
  const [categoryId, setCategoryId] = useState(initialCategoryId); // "" = all categories
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);        // "Try again" adds 1, which reloads

  useEffect(() => {
    let ignore = false; // set to true if the filters change before this request finishes

    async function loadProducts() {
      setLoading(true);
      setError("");

      // Build ?name=...&categoryId=... with only the filters that have a value
      const params = new URLSearchParams();
      if (name) params.append("name", name);
      if (categoryId) params.append("categoryId", categoryId);

      try {
        const data = await request("/products?" + params);
        if (!ignore) setProducts(data); // skip outdated responses
      } catch (err) {
        if (!ignore) setError(err.message);
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    loadProducts();
    return () => { ignore = true; }; // cleanup: mark this request as outdated
  }, [name, categoryId, version, attempt]);

  return (
    <div className="space-y-4">
      {/* Both filters live here, so they combine in one API call */}
      <div className="flex flex-col gap-2 sm:flex-row">
        <SearchBox value={name} onChange={setName} />
        <CategoryFilter categories={categories} value={categoryId} onChange={setCategoryId} />
        {(name || categoryId) && (
          <Button variant="ghost" className="h-10" onClick={() => { setName(""); setCategoryId(""); }}>
            Clear filters
          </Button>
        )}
        <Button className="h-10 sm:ml-auto" onClick={onAdd}>
          <PlusIcon data-icon="inline-start" /> Add product
        </Button>
      </div>

      {/* Screen readers hear the result count after each search or filter change (WCAG 4.1.3) */}
      <p role="status" className="sr-only">
        {!loading && !error && products.length + " product" + (products.length === 1 ? "" : "s") + " found"}
      </p>

      {error && <ErrorMessage message={error} onRetry={() => setAttempt(attempt + 1)} />}
      {!error && loading && products.length === 0 && <ListSkeleton />}
      {/* While a filter reloads, keep the old rows but fade them, so the page does not jump */}
      {!error && !(loading && products.length === 0) && (
        <div aria-busy={loading} className={"transition-opacity " + (loading ? "opacity-60" : "")}>
          <ProductList
            products={products}
            onSelect={onSelect}
            onEdit={onEdit}
            onDelete={onDelete}
            emptyTitle="No products found"
            emptyText={name || categoryId ? "Try a different name, SKU or category." : "Add your first product to get started."}
          />
        </div>
      )}
    </div>
  );
}

export default ProductsPage;
