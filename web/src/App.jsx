import { useEffect, useState } from "react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { auth } from "./firebase";
import { API } from "./api";
import Header from "./components/Header";
import SummaryCards from "./components/SummaryCards";
import ErrorMessage from "./components/ErrorMessage";
import ListSkeleton from "./components/ListSkeleton";
import ProductList from "./components/ProductList";
import SearchBox from "./components/SearchBox";
import CategoryFilter from "./components/CategoryFilter";
import LowStockView from "./components/LowStockView";
import ProductDetails from "./components/ProductDetails";
import Login from "./components/Login";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

// Root component: login check, summary, filters, product list and navigation
function App() {
  const [user, setUser] = useState(undefined); // undefined = checking, null = signed out
  const [products, setProducts] = useState([]);
  const [allProducts, setAllProducts] = useState(null); // unfiltered, for the summary cards
  const [categories, setCategories] = useState([]);
  const [name, setName] = useState("");               // search text (shared with SearchBox)
  const [categoryId, setCategoryId] = useState("");   // selected category ("" = all)
  const [view, setView] = useState("all");            // "all" or "low"
  const [selectedId, setSelectedId] = useState(null); // null = list, number = details page
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);          // "Try again" adds 1, which reloads
  const [loggingOut, setLoggingOut] = useState(false);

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
  }, [user, attempt]);

  // Load every product for the summary; again after the details page, where stock can change
  useEffect(() => {
    if (!user || selectedId !== null) return;

    async function loadSummary() {
      try {
        const response = await fetch(API + "/products");
        if (!response.ok) throw new Error("Status " + response.status);
        setAllProducts(await response.json());
      } catch (err) {
        console.error("Failed to load summary:", err); // the product list shows the error to the user
      }
    }

    loadSummary();
  }, [user, selectedId, attempt]);

  // Load the products when signed in, when a filter changes, and after the details page
  useEffect(() => {
    if (!user || selectedId !== null) return;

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
  }, [name, categoryId, user, selectedId, attempt]);

  // Sign out of Firebase and go back to the first screen
  async function handleLogout() {
    setLoggingOut(true);
    try {
      await signOut(auth);
      setSelectedId(null);
      setView("all");
    } catch (err) {
      console.error("Logout failed:", err);
      setError("Could not log out. Try again.");
    } finally {
      setLoggingOut(false);
    }
  }

  // Open the details at the top of the page, even when the list was scrolled down
  function openProduct(id) {
    setSelectedId(id);
    window.scrollTo(0, 0);
  }

  // Still asking Firebase
  if (user === undefined) {
    return (
      <div className="flex min-h-svh items-center justify-center">
        <Spinner className="size-6" />
      </div>
    );
  }

  // Signed out: show only the login page, no data
  if (user === null) return <Login />;

  const header = <Header email={user.email} onLogout={handleLogout} loggingOut={loggingOut} />;

  // A product is selected: show its details only
  if (selectedId !== null) {
    return (
      <>
        {header}
        <main className="mx-auto max-w-5xl px-4 py-6">
          <ProductDetails id={selectedId} onBack={() => setSelectedId(null)} />
        </main>
      </>
    );
  }

  return (
    <>
      {header}
      <main className="mx-auto max-w-5xl space-y-4 px-4 py-6">
        <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
        <SummaryCards products={allProducts} />

        <nav aria-label="Product views" className="flex gap-2 pt-2">
          <Button
            variant={view === "all" ? "default" : "outline"}
            className="h-10 flex-1 px-4 sm:flex-none"
            aria-current={view === "all" ? "page" : undefined}
            onClick={() => setView("all")}
          >
            All products
          </Button>
          <Button
            variant={view === "low" ? "default" : "outline"}
            className="h-10 flex-1 px-4 sm:flex-none"
            aria-current={view === "low" ? "page" : undefined}
            onClick={() => setView("low")}
          >
            Low stock
          </Button>
        </nav>

        {view === "all" ? (
          <>
            {/* Both filters live here, so they combine in one API call */}
            <div className="flex flex-col gap-2 sm:flex-row">
              <SearchBox value={name} onChange={setName} />
              <CategoryFilter categories={categories} value={categoryId} onChange={setCategoryId} />
              {(name || categoryId) && (
                <Button variant="ghost" className="h-10" onClick={() => { setName(""); setCategoryId(""); }}>
                  Clear filters
                </Button>
              )}
            </div>

            {error && <ErrorMessage message={error} onRetry={() => setAttempt(attempt + 1)} />}
            {!error && loading && products.length === 0 && <ListSkeleton />}
            {/* While a filter reloads, keep the old rows but fade them, so the page does not jump */}
            {!error && !(loading && products.length === 0) && (
              <div aria-busy={loading} className={"transition-opacity " + (loading ? "opacity-60" : "")}>
                <ProductList
                  products={products}
                  onSelect={openProduct}
                  emptyTitle="No products found"
                  emptyText="Try a different name, SKU or category."
                />
              </div>
            )}
          </>
        ) : (
          <LowStockView onSelect={openProduct} />
        )}
      </main>
    </>
  );
}

export default App;
