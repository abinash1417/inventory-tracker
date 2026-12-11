// One table row for one product
function ProductRow({ product, onSelect }) {
  return (
    <tr>
      <td>{product.name}</td>
      <td>{product.sku}</td>
      <td>{product.categoryName}</td>
      <td>{product.currentStock}</td> {/* calculated by the API from movements */}
      <td>
        {/* Tell the parent which product was clicked */}
        <button onClick={() => onSelect(product.id)}>View</button>
      </td>
    </tr>
  );
}

export default ProductRow;