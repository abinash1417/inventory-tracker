import { useEffect, useRef } from "react";
import { SearchIcon } from "lucide-react";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";

// Text box for name or SKU. The parent owns the text, so the filters can combine.
// Press "/" anywhere on the page to jump into it (a common shortcut, shown as a hint in the box).
function SearchBox({ value, onChange }) {
  const input = useRef(null);

  useEffect(() => {
    function onKey(e) {
      const typing = e.target.closest?.("input, textarea, select, [contenteditable]");
      if (e.key === "/" && !typing && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault(); // do not type the "/" itself
        input.current?.focus();
      }
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  return (
    <InputGroup className="h-10 bg-card sm:max-w-sm">
      <InputGroupAddon>
        <SearchIcon />
      </InputGroupAddon>
      <InputGroupInput
        ref={input}
        type="search"
        className="md:text-base"
        aria-label="Search by name or SKU"
        aria-keyshortcuts="/"
        placeholder="Search by name or SKU"
        value={value}
        // Send every keystroke up to the parent
        onChange={(event) => onChange(event.target.value)}
      />
      {/* Keyboard hint; hidden on touch-sized screens where there is no keyboard */}
      {!value && (
        <InputGroupAddon align="inline-end" className="hidden sm:flex" aria-hidden="true">
          <kbd className="rounded border bg-muted px-1.5 font-mono text-xs text-muted-foreground">/</kbd>
        </InputGroupAddon>
      )}
    </InputGroup>
  );
}

export default SearchBox;
