// Text box for name or SKU. The parent (App) owns the text, so the filters can combine.
function SearchBox({ value, onChange }) {
  return (
    <input
      type="text"
      placeholder="Search by name or SKU"
      value={value}
      // Send every keystroke up to the parent
      onChange={(event) => onChange(event.target.value)}
    />
  );
}

export default SearchBox;