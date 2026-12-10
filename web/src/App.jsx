import { useEffect, useState } from "react";
import "./App.css";
import ProductList from "./components/ProductList";
import SearchBox from "./components/SearchBox";
import CategoryFilter from "./components/CategoryFilter";
import LowStockView from "./components/LowStockView";

function App() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [name, setName] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [view, setView] = useState("all");

  // Load the categories once
  useEffect(() => {
    fetch("http://localhost:8080/categories")
      .then((response) => response.json())
      .then((data) => setCategories(data));
  }, []);

  // Load the products again whenever the search text or category changes
  useEffect(() => {
    const params = new URLSearchParams();

    if (name !== "") {
      params.append("name", name);
    }
    if (categoryId !== "") {
      params.append("categoryId", categoryId);
    }

    fetch("http://localhost:8080/products?" + params.toString())
      .then((response) => response.json())
      .then((data) => setProducts(data));
  }, [name, categoryId]);

  return (
    <div>
      <h1>Inventory Tracker</h1>

      <div className="tabs">
        <button onClick={() => setView("all")}>All products</button>
        <button onClick={() => setView("low")}>Low stock</button>
      </div>

      {view === "all" && (
        <div>
          <div className="filters">
            <SearchBox value={name} onChange={setName} />
            <CategoryFilter
              categories={categories}
              value={categoryId}
              onChange={setCategoryId}
            />
          </div>

          <ProductList products={products} />
        </div>
      )}

      {view === "low" && <LowStockView />}
    </div>
  );
}

export default App;