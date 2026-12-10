import { useEffect, useState } from "react";
import { API } from "../api";
import ProductList from "./ProductList";

// Products below their reorder level
function LowStockView({ onSelect }) {
  const [products, setProducts] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(API + "/products/low-stock")
      .then((response) => response.json())
      .then(setProducts)
      .catch((err) => {
        console.error("Failed to load low stock:", err);
        setError("Cannot load low-stock products.");
      });
  }, []);

  return (
    <div>
      <h2>Low stock</h2>
      {error ? <p className="error">{error}</p> : <ProductList products={products} onSelect={onSelect} />}
    </div>
  );
}

export default LowStockView;