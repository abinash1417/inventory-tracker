import { useEffect, useState } from "react";
import { API } from "../api";
import MovementForm from "./MovementForm";

// One product with its stock, the movement form and the movement history
function ProductDetails({ id, onBack }) {
  const [details, setDetails] = useState(null);
  const [error, setError] = useState("");

  function loadDetails() {
    fetch(API + "/products/" + id)
      .then((response) => {
        if (!response.ok) throw new Error("Status " + response.status);
        return response.json();
      })
      .then((data) => {
        setDetails(data);
        setError("");
      })
      .catch((err) => {
        console.error("Failed to load product", id, err);
        setError("Cannot load this product.");
      });
  }

  useEffect(loadDetails, [id]);

  if (error) {
    return (
      <div>
        <button onClick={onBack}>Back</button>
        <p className="error">{error}</p>
      </div>
    );
  }
  if (details === null) return <p>Loading...</p>;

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
      {details.movements.length === 0 ? (
        <p>No movements yet.</p>
      ) : (
        <table>
          <thead>
            <tr><th>Date</th><th>Type</th><th>Change</th></tr>
          </thead>
          <tbody>
            {details.movements.map((m) => (
              <tr key={m.id}>
                <td>{m.createdAt.replace("T", " ")}</td>
                <td>{m.type}</td>
                <td>{m.quantityChange}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default ProductDetails;