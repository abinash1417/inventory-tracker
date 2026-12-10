function ProductRow({ product, onSelect }) {
  return (
    <tr>
      <td>{product.name}</td>
      <td>{product.sku}</td>
      <td>{product.categoryName}</td>
      <td>{product.currentStock}</td>
      <td>
        <button onClick={() => onSelect(product.id)}>View</button>
      </td>
    </tr>
  );
}

export default ProductRow;