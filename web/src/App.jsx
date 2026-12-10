import { useEffect, useState } from "react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { auth } from "./firebase";
import { API } from "./api";
import "./App.css";
import ProductList from "./components/ProductList";
import SearchBox from "./components/SearchBox";
import CategoryFilter from "./components/CategoryFilter";
import LowStockView from "./components/LowStockView";
import ProductDetails from "./components/ProductDetails";
import Login from "./components/Login";

// Root component: login check, filters, product list and navigation
function App() {
  const [user, setUser] = useState(undefined); // undefined = checking, null = signed out
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [name, setName] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [view, setView] = useState("all");
  const [selectedId, setSelectedId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Watch the login state
  useEffect(() => onAuthStateChanged(auth, setUser), []);

  // Load the categories once signed in
  useEffect(() => {
    if (!user) return;

    fetch(API + "/categories")
      .then((response) => response.json())
      .then(setCategories)
      .catch((err) => {
        console.error("Failed to load categories:", err);
        setError("Cannot load categories. Is the API running?");
      });
  }, [user]);

  // Load the products when signed in, and again when a filter changes
  useEffect(() => {
    if (!user) return;

    const params = new URLSearchParams();
    if (name) params.append("name", name);
    if (categoryId) params.append("categoryId", categoryId);

    setLoading(true);
    setError("");

    fetch(API + "/products?" + params)
      .then((response) => {
        if (!response.ok) throw new Error("Status " + response.status);
        return response.json();
      })
      .then(setProducts)
      .catch((err) => {
        console.error("Failed to load products:", err);
        setError("Cannot load products. Is the API running?");
      })
      .finally(() => setLoading(false));
  }, [name, categoryId, user]);

  function handleLogout() {
    signOut(auth);
    setSelectedId(null);
    setView("all");
  }

  if (user === undefined) return <p>Loading...</p>; // still asking Firebase

  // Signed out: show only the login page
  if (user === null) {
    return (
      <div>
        <h1>Inventory Tracker</h1>
        <Login />
      </div>
    );
  }

  // A product is selected: show its details only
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
        <button onClick={handleLogout}>Logout</button>
      </div>

      {view === "all" ? (
        <div>
          <div className="filters">
            <SearchBox value={name} onChange={setName} />
            <CategoryFilter categories={categories} value={categoryId} onChange={setCategoryId} />
          </div>

          {loading && <p>Loading...</p>}
          {error && <p className="error">{error}</p>}
          {!loading && !error && <ProductList products={products} onSelect={setSelectedId} />}
        </div>
      ) : (
        <LowStockView onSelect={setSelectedId} />
      )}
    </div>
  );
}

export default App;