import { SearchIcon } from "lucide-react";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";

// Text box for name or SKU. The parent (App) owns the text, so the filters can combine.
function SearchBox({ value, onChange }) {
  return (
    <InputGroup className="h-10 bg-card sm:max-w-sm">
      <InputGroupAddon>
        <SearchIcon />
      </InputGroupAddon>
      <InputGroupInput
        type="search"
        className="md:text-base"
        aria-label="Search by name or SKU"
        placeholder="Search by name or SKU"
        value={value}
        // Send every keystroke up to the parent
        onChange={(event) => onChange(event.target.value)}
      />
    </InputGroup>
  );
}

export default SearchBox;
