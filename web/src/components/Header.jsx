import { BoxesIcon, LogOutIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

// Top bar on every signed-in page: app name, signed-in email and logout
function Header({ email, onLogout, loggingOut }) {
  return (
    <header className="sticky top-0 z-10 border-b bg-card">
      <div className="mx-auto flex h-14 max-w-5xl items-center gap-3 px-4">
        <BoxesIcon className="size-5 text-primary" aria-hidden="true" />
        <p className="font-semibold">Inventory Tracker</p>
        <p className="ml-auto hidden truncate text-sm text-muted-foreground sm:block">{email}</p>
        <Button variant="outline" className="ml-auto sm:ml-0" onClick={onLogout} disabled={loggingOut}>
          {loggingOut ? <Spinner data-icon="inline-start" /> : <LogOutIcon data-icon="inline-start" />}
          {loggingOut ? "Logging out..." : "Logout"}
        </Button>
      </div>
    </header>
  );
}

export default Header;
