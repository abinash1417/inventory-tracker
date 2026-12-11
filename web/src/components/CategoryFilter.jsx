// Dropdown of categories. The parent (App) owns the selected value.
function CategoryFilter({ categories, value, onChange }) {
  return (
    // Report the new selection to the parent on every change
    <select value={value} onChange={(event) => onChange(event.target.value)}>
      {/* Empty value means "no category filter" */}
      <option value="">All categories</option>
      {/* One option per category; key helps React track each item */}
      {categories.map((category) => (
        <option key={category.id} value={category.id}>
          {category.name}
        </option>
      ))}
    </select>
  );
}

export default CategoryFilter;