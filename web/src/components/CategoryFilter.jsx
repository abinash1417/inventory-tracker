import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";

// Dropdown of categories. The parent (App) owns the selected value.
function CategoryFilter({ categories, value, onChange }) {
  return (
    // Report the new selection to the parent on every change
    <NativeSelect
      className="w-full rounded-lg bg-card sm:w-52 [&_select]:h-10 [&_select]:text-base"
      aria-label="Filter by category"
      value={value}
      onChange={(event) => onChange(event.target.value)}
    >
      {/* Empty value means "no category filter" */}
      <NativeSelectOption value="">All categories</NativeSelectOption>
      {/* One option per category; key helps React track each item */}
      {categories.map((category) => (
        <NativeSelectOption key={category.id} value={category.id}>
          {category.name}
        </NativeSelectOption>
      ))}
    </NativeSelect>
  );
}

export default CategoryFilter;
