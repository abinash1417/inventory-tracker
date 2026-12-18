import { useEffect, useRef, useState } from "react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { toast } from "sonner";
import { auth } from "./firebase";
import { request } from "./api";
import { PAGES } from "./pages";
import { isLow } from "./stock";
import AppSidebar from "./components/AppSidebar";
import CategoriesPage from "./components/CategoriesPage";
import CategoryHealth from "./components/CategoryHealth";
import ConfirmDeleteDialog from "./components/ConfirmDeleteDialog";
import ErrorMessage from "./components/ErrorMessage";
import Login from "./components/Login";
import LowStockView from "./components/LowStockView";
import ProductDetails from "./components/ProductDetails";
import ProductFormDialog from "./components/ProductFormDialog";
import ProductsPage from "./components/ProductsPage";
import SummaryCards from "./components/SummaryCards";
import ThemeToggle from "./components/ThemeToggle";
import UserMenu from "./components/UserMenu";
import { ChevronRightIcon } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { Spinner } from "@/components/ui/spinner";

// Root component: waits for Firebase, then shows the login page or the signed-in app
function App() {
  const [user, setUser] = useState(undefined); // undefined = checking, null = signed out

  // Watch the login state; returning the unsubscribe function cleans up when App unmounts
  useEffect(() => onAuthStateChanged(auth, setUser), []);

  if (user === undefined) {
    return (
      <div className="flex min-h-svh items-center justify-center">
        <Spinner className="size-6" />
      </div>
    );
  }

  // Signed out: show only the login page, no data
  if (user === null) return <Login />;

  return <Workspace email={user.email} />;
}

// Signed-in app: sidebar, top bar, the current page, and the product dialogs (one copy, shared by every page)
function Workspace({ email }) {
  const [page, setPage] = useState("dashboard");      // a key of PAGES
  const [selectedId, setSelectedId] = useState(null); // null = page, number = product details
  const [productsCategory, setProductsCategory] = useState(""); // category the Products page opens filtered by
  const [allProducts, setAllProducts] = useState(null); // unfiltered, for the dashboard and sidebar counts
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [version, setVersion] = useState(0);          // +1 after any add/edit/delete; pages reload on it
  const [editing, setEditing] = useState(undefined);  // undefined = dialog closed, null = new product, object = edit
  const [deleting, setDeleting] = useState(null);     // product waiting for delete confirmation
  const [loggingOut, setLoggingOut] = useState(false);

  const refresh = () => setVersion((v) => v + 1);

  // Load every product and category; again after any change
  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const [products, cats] = await Promise.all([request("/products"), request("/categories")]);
        setAllProducts(products);
        setCategories(cats);
        setError("");
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [version]);

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await signOut(auth); // App then shows the login page
    } catch (err) {
      console.error("Logout failed:", err);
      toast.error("Could not log out. Try again.");
      setLoggingOut(false);
    }
  }

  // categoryId: open Products already filtered (from a category card); the sidebar opens it unfiltered
  function navigate(key, categoryId = "") {
    setPage(key);
    setSelectedId(null);
    setProductsCategory(categoryId);
    window.scrollTo(0, 0);
  }

  // Open the details at the top of the page, even when the list was scrolled down
  function openProduct(id) {
    setSelectedId(id);
    window.scrollTo(0, 0);
  }

  async function deleteProduct() {
    await request("/products/" + deleting.id, { method: "DELETE" });
    toast.success("Product deleted", { description: deleting.name });
    if (selectedId === deleting.id) setSelectedId(null); // its details page is gone
    refresh();
  }

  // Shown in the sidebar footer, so a stopped or outdated API is noticed straight away
  const apiStatus = error ? "offline" : loading && allProducts === null ? "connecting" : "online";

  // Shared by every list and the details page
  const productActions = { onEdit: setEditing, onDelete: setDeleting };

  const counts = {
    products: allProducts?.length,
    low: allProducts?.filter(isLow).length,
    categories: categories.length,
  };

  let content;
  if (selectedId !== null) {
    content = <ProductDetails id={selectedId} version={version} {...productActions} />;
  } else if (page === "products") {
    // key: a new category filter (from a category card) starts the page fresh with that filter
    content = <ProductsPage key={productsCategory} initialCategoryId={productsCategory} categories={categories} version={version} onSelect={openProduct} onAdd={() => setEditing(null)} {...productActions} />;
  } else if (page === "low") {
    content = <LowStockView version={version} onSelect={openProduct} {...productActions} />;
  } else if (page === "categories") {
    content = (
      <CategoriesPage categories={categories} products={allProducts} loading={loading} onChanged={refresh}
        onViewProducts={(id) => navigate("products", String(id))} />
    );
  } else {
    content = (
      <>
        <SummaryCards products={allProducts} />
        <CategoryHealth products={allProducts} />
      </>
    );
  }

  // On the details page: the product name, from the list App already has
  const productName = selectedId !== null ? allProducts?.find((p) => p.id === selectedId)?.name : null;
  const pageTitle = productName ?? PAGES[page].label;

  // Accessibility: name the browser tab after the page (WCAG 2.4.2), and after a page change move
  // keyboard/screen-reader focus to the new content, as a real page load would (not on the first load)
  const contentRef = useRef(null);
  const firstRender = useRef(true);
  useEffect(() => {
    document.title = pageTitle + " · Inventory Tracker";
  }, [pageTitle]);
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    contentRef.current?.focus();
  }, [page, selectedId, productsCategory]);

  return (
    <SidebarProvider>
      {/* First thing Tab reaches: jump past the sidebar straight to the page (WCAG 2.4.1) */}
      <a href="#content"
        className="sr-only z-50 rounded-lg bg-primary px-4 py-2 font-medium text-primary-foreground focus:not-sr-only focus:fixed focus:top-3 focus:left-3">
        Skip to content
      </a>
      <AppSidebar page={page} onNavigate={navigate} counts={counts} apiStatus={apiStatus} onRetry={refresh} />

      <SidebarInset>
        <header className="sticky top-0 z-10 flex h-14 shrink-0 items-center gap-2 border-b bg-background/80 px-4 backdrop-blur">
          <SidebarTrigger className="-ml-1" />
          <Separator orientation="vertical" className="mr-1 data-[orientation=vertical]:h-4" />
          {/* Breadcrumb: where you are, and one click back to the page you came from */}
          <nav aria-label="Breadcrumb" className="min-w-0">
            {selectedId === null ? (
              <h1 className="font-semibold">{PAGES[page].label}</h1>
            ) : (
              <ol className="flex min-w-0 items-center gap-1 text-sm">
                <li>
                  <button type="button" className="rounded-md px-1 py-0.5 text-muted-foreground hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
                    onClick={() => setSelectedId(null)}>
                    {PAGES[page].label}
                  </button>
                </li>
                <li aria-hidden="true"><ChevronRightIcon className="size-4 text-muted-foreground" /></li>
                <li className="truncate font-medium" aria-current="page">{productName ?? "Product"}</li>
              </ol>
            )}
          </nav>
          <div className="ml-auto flex items-center gap-1">
            <ThemeToggle />
            <Separator orientation="vertical" className="mx-1 data-[orientation=vertical]:h-5" />
            <UserMenu email={email} onLogout={handleLogout} loggingOut={loggingOut} />
          </div>
        </header>

        {/* tabIndex -1: can receive focus from code and the skip link, but is not a Tab stop */}
        <div id="content" ref={contentRef} tabIndex={-1} role="region" aria-label={pageTitle}
          className="mx-auto w-full max-w-6xl space-y-4 p-4 outline-none md:p-6">
          {/* Dashboard/sidebar data failed: say so on every page, since the counts and categories are missing */}
          {error && <ErrorMessage message={error} onRetry={refresh} />}
          {content}
        </div>
      </SidebarInset>

      <ProductFormDialog
        open={editing !== undefined}
        product={editing}
        categories={categories}
        onClose={() => setEditing(undefined)}
        onSaved={() => { setEditing(undefined); refresh(); }}
      />
      <ConfirmDeleteDialog
        open={deleting !== null}
        title={"Delete " + (deleting?.name ?? "") + "?"}
        description="The product and its whole movement history will be removed permanently. This cannot be undone."
        onConfirm={deleteProduct}
        onClose={() => setDeleting(null)}
      />
    </SidebarProvider>
  );
}

export default App;
