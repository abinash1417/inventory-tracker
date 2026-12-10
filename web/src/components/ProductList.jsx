import ProductRow from "./ProductRow";

function ProductList({ products, onSelect }) {
  if (products.length === 0) {
    return <p>No products found.</p>;
  }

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
        {products.map((product) => (
          <ProductRow key={product.id} product={product} onSelect={onSelect} />
        ))}
      </tbody>
    </table>
  );
}

export default ProductList;