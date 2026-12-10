function ProductRow({ product }) {
  return (
    <tr>
      <td>{product.name}</td>
      <td>{product.sku}</td>
      <td>{product.categoryName}</td>
      <td>{product.currentStock}</td>
    </tr>
  );
}

export default ProductRow;