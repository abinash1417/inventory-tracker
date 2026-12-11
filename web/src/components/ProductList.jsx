import ProductRow from "./ProductRow";

// Table of products, or a message when there are none (the "empty" state)
function ProductList({ products, onSelect }) {
  if (products.length === 0) return <p>No products found.</p>;

  return (
    <table>
      <thead>
        <tr>
          <th>Name</th>
          <th>SKU</th>
          <th>Category</th>
          <th>Stock</th>
          <th></th>
        </tr>
      </thead>
      <tbody>
        {/* One ProductRow per product */}
        {products.map((product) => (
          <ProductRow key={product.id} product={product} onSelect={onSelect} />
        ))}
      </tbody>
    </table>
  );
}

export default ProductList;