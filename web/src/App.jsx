import { useEffect, useState } from "react";
import "./App.css";
import ProductList from "./components/ProductList";
import SearchBox from "./components/SearchBox";
import CategoryFilter from "./components/CategoryFilter";
import LowStockView from "./components/LowStockView";
import ProductDetails from "./components/ProductDetails";

function App() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [name, setName] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [view, setView] = useState("all");
  const [selectedId, setSelectedId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Load the categories once
  useEffect(() => {
    fetch("http://localhost:8080/categories")
      .then((response) => response.json())
      .then((data) => setCategories(data))
      .catch(() => setError("Cannot load categories. Is the API running?"));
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

    setLoading(true);
    setError("");

    fetch("http://localhost:8080/products?" + params.toString())
      .then((response) => {
        if (!response.ok) {
          throw new Error("Request failed");
        }
        return response.json();
      })
      .then((data) => {
        setProducts(data);
        setLoading(false);
      })
      .catch(() => {
        setError("Cannot load products. Is the API running?");
        setLoading(false);
      });
  }, [name, categoryId]);

  if (selectedId !== null) {
    return (
      <div>
        <h1>Inventory Tracker</h1>
        <ProductDetails id={selectedId} onBack={() => setSelectedId(null)} />
      </div>
    );
  }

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

          {loading && <p>Loading...</p>}
          {error !== "" && <p className="error">{error}</p>}
          {!loading && error === "" && (
            <ProductList products={products} onSelect={setSelectedId} />
          )}
        </div>
      )}

      {view === "low" && <LowStockView onSelect={setSelectedId} />}
    </div>
  );
}

export default App;