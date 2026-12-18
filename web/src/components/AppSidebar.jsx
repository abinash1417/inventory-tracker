import { BoxesIcon, RefreshCwIcon } from "lucide-react";
import { NAV_GROUPS, PAGES } from "../pages";
import {
  Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarHeader,
  SidebarMenu, SidebarMenuBadge, SidebarMenuButton, SidebarMenuItem, SidebarRail, useSidebar,
} from "@/components/ui/sidebar";

// How the API connection looks in the footer
const STATUS = {
  online: { dot: "bg-emerald-500", text: "API connected" },
  connecting: { dot: "bg-amber-500 animate-pulse", text: "Connecting to API..." },
  offline: { dot: "bg-red-500", text: "API unreachable · Retry" },
};

// Left navigation: app name, grouped pages (with live counts), and the API connection status.
// Collapses to icons on desktop (Ctrl+B), and becomes a slide-in sheet on phones.
function AppSidebar({ page, onNavigate, counts, apiStatus, onRetry }) {
  const { setOpenMobile } = useSidebar();
  const status = STATUS[apiStatus];

  function go(key) {
    onNavigate(key);
    setOpenMobile(false); // on phones, close the sheet after choosing
  }

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" onClick={() => go("dashboard")} tooltip="Inventory Tracker">
              <span className="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
                <BoxesIcon className="size-4" />
              </span>
              <span className="grid leading-tight">
                <span className="font-semibold">Inventory Tracker</span>
                <span className="text-xs text-muted-foreground">Warehouse stock</span>
              </span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <nav aria-label="Main">
          {NAV_GROUPS.map((group) => (
            <SidebarGroup key={group.label}>
              <SidebarGroupLabel>{group.label}</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {group.pages.map((key) => {
                    const { label, icon: Icon } = PAGES[key];
                    return (
                      <SidebarMenuItem key={key}>
                        <SidebarMenuButton isActive={page === key} aria-current={page === key ? "page" : undefined}
                          tooltip={label} onClick={() => go(key)}>
                          <Icon /> <span>{label}</span>
                        </SidebarMenuButton>
                        {counts[key] > 0 && (
                          <SidebarMenuBadge className={key === "low" ? "text-amber-700 dark:text-amber-400" : undefined}>
                            {counts[key]}
                          </SidebarMenuBadge>
                        )}
                      </SidebarMenuItem>
                    );
                  })}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          ))}
        </nav>
      </SidebarContent>

      {/* Always-visible connection status; when offline it doubles as the retry button */}
      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton tooltip={status.text} onClick={apiStatus === "offline" ? onRetry : undefined}
              aria-disabled={apiStatus !== "offline"} className={apiStatus === "offline" ? "" : "cursor-default hover:bg-transparent"}>
              <span className="flex size-4 items-center justify-center" aria-hidden="true">
                <span className={"size-2.5 rounded-full " + status.dot} />
              </span>
              <span role="status" className="text-xs text-muted-foreground">{status.text}</span>
              {apiStatus === "offline" && <RefreshCwIcon className="ml-auto" />}
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}

export default AppSidebar;
