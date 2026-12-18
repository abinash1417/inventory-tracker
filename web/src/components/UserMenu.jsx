import { ChevronDownIcon, LogOutIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

// Account menu in the top-right corner (where most apps put it): who is signed in, and Log out
function UserMenu({ email, onLogout, loggingOut }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="h-10 gap-2 px-1.5 sm:pr-2" aria-label={"Account menu for " + email}>
          <span className="flex size-7 items-center justify-center rounded-full bg-primary text-sm font-medium text-primary-foreground uppercase" aria-hidden="true">
            {email?.[0] ?? "?"}
          </span>
          {/* Wide screens: show who is signed in without opening the menu */}
          <span className="hidden max-w-48 truncate text-sm font-normal md:block">{email}</span>
          <ChevronDownIcon className="text-muted-foreground" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-56">
        <DropdownMenuLabel className="font-normal">
          <span className="block text-xs text-muted-foreground">Signed in as</span>
          <span className="block truncate">{email}</span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onSelect={onLogout} disabled={loggingOut}>
          <LogOutIcon /> {loggingOut ? "Logging out..." : "Log out"}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export default UserMenu;
