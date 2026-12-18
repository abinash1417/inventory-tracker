import { FolderTreeIcon, LayoutDashboardIcon, PackageIcon, TriangleAlertIcon } from "lucide-react";

// The app's pages. App.jsx decides what each one shows.
export const PAGES = {
  dashboard: { label: "Dashboard", icon: LayoutDashboardIcon },
  products: { label: "Products", icon: PackageIcon },
  low: { label: "Low stock", icon: TriangleAlertIcon },
  categories: { label: "Categories", icon: FolderTreeIcon },
};

// Sidebar sections, so related pages sit together under a heading
export const NAV_GROUPS = [
  { label: "Overview", pages: ["dashboard"] },
  { label: "Inventory", pages: ["products", "low"] },
  { label: "Setup", pages: ["categories"] },
];
