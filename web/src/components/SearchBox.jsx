function SearchBox({ value, onChange }) {
  return (
    <input
      type="text"
      placeholder="Search by name or SKU"
      value={value}
      onChange={(event) => onChange(event.target.value)}
    />
  );
}

export default SearchBox;