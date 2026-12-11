import { useEffect, useState } from "react";
import { API } from "../api";
import MovementForm from "./MovementForm";

// One product with its stock, the movement form and the movement history
function ProductDetails({ id, onBack }) {
  const [details, setDetails] = useState(null);
  const [error, setError] = useState("");

  // Load the product and its history (also called after a movement is saved)
  async function loadDetails() {
    try {
      const response = await fetch(API + "/products/" + id);
      if (!response.ok) throw new Error("Status " + response.status);
      setDetails(await response.json());
      setError("");
    } catch (err) {
      console.error("Failed to load product", id, err); // for the developer
      setError("Cannot load this product."); // for the user
    }
  }

  // Load when the page opens or the id changes
  useEffect(() => {
    loadDetails();
  }, [id]);

  // Error state: only a Back button and the message
  if (error) {
    return (
      <div>
        <button onClick={onBack}>Back</button>
        <p className="error">{error}</p>
      </div>
    );
  }
  // Loading state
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

      {/* After saving, MovementForm calls loadDetails to refresh stock and history */}
      <MovementForm productId={id} onSaved={loadDetails} />

      <h3>Movement history</h3>
      {/* Empty state */}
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
                {/* "2026-12-08T10:00:00" -> "2026-12-08 10:00:00" */}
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