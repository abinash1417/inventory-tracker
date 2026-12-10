import { useEffect, useState } from "react";
import MovementForm from "./MovementForm";

function ProductDetails({ id, onBack }) {
  const [details, setDetails] = useState(null);
  const [error, setError] = useState("");

  function loadDetails() {
    fetch("http://localhost:8080/products/" + id)
      .then((response) => {
        if (!response.ok) {
          throw new Error("Request failed");
        }
        return response.json();
      })
      .then((data) => {
        setDetails(data);
        setError("");
      })
      .catch(() => setError("Cannot load this product."));
  }

  useEffect(() => {
    loadDetails();
  }, [id]);

  if (error !== "") {
    return (
      <div>
        <button onClick={onBack}>Back</button>
        <p className="error">{error}</p>
      </div>
    );
  }

  if (details === null) {
    return <p>Loading...</p>;
  }

  const product = details.product;

  return (
    <div>
      <button onClick={onBack}>Back</button>

      <h2>{product.name}</h2>
      <p>SKU: {product.sku}</p>
      <p>Category: {product.categoryName}</p>
      <p>Current stock: {product.currentStock}</p>
      <p>Reorder level: {product.reorderLevel}</p>

      <MovementForm productId={id} onSaved={loadDetails} />

      <h3>Movement history</h3>
      {details.movements.length === 0 && <p>No movements yet.</p>}
      {details.movements.length > 0 && (
        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>Type</th>
              <th>Change</th>
            </tr>
          </thead>
          <tbody>
            {details.movements.map((movement) => (
              <tr key={movement.id}>
                <td>{movement.createdAt.replace("T", " ")}</td>
                <td>{movement.type}</td>
                <td>{movement.quantityChange}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default ProductDetails;