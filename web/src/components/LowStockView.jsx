import { useEffect, useState } from "react";
import ProductList from "./ProductList";

function LowStockView({ onSelect }) {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    fetch("http://localhost:8080/products/low-stock")
      .then((response) => response.json())
      .then((data) => setProducts(data));
  }, []);

  return (
    <div>
      <h2>Low stock</h2>
      <ProductList products={products} onSelect={onSelect} />
    </div>
  );
}

export default LowStockView;