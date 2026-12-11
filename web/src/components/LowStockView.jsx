import { useEffect, useState } from "react";
import { API } from "../api";
import ProductList from "./ProductList";

// Products below their reorder level
function LowStockView({ onSelect }) {
  const [products, setProducts] = useState([]);
  const [error, setError] = useState("");

  // Load once when the view opens
  useEffect(() => {
    async function loadLowStock() {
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
  }, []);

  return (
    <div>
      <h2>Low stock</h2>
      {error ? <p className="error">{error}</p> : <ProductList products={products} onSelect={onSelect} />}
    </div>
  );
}

export default LowStockView;