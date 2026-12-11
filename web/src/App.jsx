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
  const [name, setName] = useState("");               // search text (shared with SearchBox)
  const [categoryId, setCategoryId] = useState("");   // selected category ("" = all)
  const [view, setView] = useState("all");            // "all" or "low"
  const [selectedId, setSelectedId] = useState(null); // null = list, number = details page
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Watch the login state; returning the unsubscribe function cleans up when App unmounts
  useEffect(() => onAuthStateChanged(auth, setUser), []);

  // Load the categories once the user is signed in
  useEffect(() => {
    if (!user) return; // signed out: request nothing

    async function loadCategories() {
      try {
        const response = await fetch(API + "/categories");
        // fetch does not throw on 4xx/5xx, so check it ourselves
        if (!response.ok) throw new Error("Status " + response.status);
        setCategories(await response.json());
      } catch (err) {
        console.error("Failed to load categories:", err); // for the developer
        setError("Cannot load categories. Is the API running?"); // for the user
      }
    }

    loadCategories();
  }, [user]);

  // Load the products when signed in, and again whenever a filter changes
  useEffect(() => {
    if (!user) return;

    let ignore = false; // set to true if the filters change before this request finishes

    async function loadProducts() {
      setLoading(true);
      setError("");

      // Build ?name=...&categoryId=... with only the filters that have a value
      const params = new URLSearchParams();
      if (name) params.append("name", name);
      if (categoryId) params.append("categoryId", categoryId);

      try {
        const response = await fetch(API + "/products?" + params);
        if (!response.ok) throw new Error("Status " + response.status);
        const data = await response.json();
        if (!ignore) setProducts(data); // skip outdated responses
      } catch (err) {
        console.error("Failed to load products:", err);
        if (!ignore) setError("Cannot load products. Is the API running?");
      } finally {
        if (!ignore) setLoading(false); // runs on success and on error
      }
    }

    loadProducts();
    return () => { ignore = true; }; // cleanup: mark this request as outdated
  }, [name, categoryId, user]);

  // Sign out of Firebase and go back to the first screen
  async function handleLogout() {
    try {
      await signOut(auth);
      setSelectedId(null);
      setView("all");
    } catch (err) {
      console.error("Logout failed:", err);
      setError("Could not log out. Try again.");
    }
  }

  if (user === undefined) return <p>Loading...</p>; // still asking Firebase

  // Signed out: show only the login page, no data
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
          {/* Both filters live here, so they combine in one API call */}
          <div className="filters">
            <SearchBox value={name} onChange={setName} />
            <CategoryFilter categories={categories} value={categoryId} onChange={setCategoryId} />
          </div>

          {loading && <p>Loading...</p>}
          {error && <p className="error">{error}</p>}
          {/* Show the table only when loaded without an error */}
          {!loading && !error && <ProductList products={products} onSelect={setSelectedId} />}
        </div>
      ) : (
        <LowStockView onSelect={setSelectedId} />
      )}
    </div>
  );
}

export default App;