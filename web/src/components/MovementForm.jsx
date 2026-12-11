import { useState } from "react";
import { API } from "../api";

// Records IN, OUT or ADJUST for one product and shows API errors (e.g. stock below zero)
function MovementForm({ productId, onSaved }) {
  const [type, setType] = useState("IN");
  const [quantity, setQuantity] = useState("");
  const [error, setError] = useState("");

  async function handleSave() {
    setError("");

    try {
      const response = await fetch(API + "/products/" + productId + "/movements", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type, quantity: Number(quantity) }), // the API makes OUT negative
      });

      if (response.ok) {
        setQuantity(""); // clear the box
        onSaved(); // ask the parent to reload the details
        return;
      }

      // The API answered with an error (400/404/409): show its message on the form
      const data = await response.json();
      console.warn("Movement rejected:", response.status, data.message);
      setError(data.message);
    } catch (err) {
      // Network failure, or the response was not JSON
      console.error("Failed to save movement:", err);
      setError("Cannot reach the server");
    }
  }

  return (
    <div className="movement-form">
      <h3>Record movement</h3>
      <select value={type} onChange={(e) => setType(e.target.value)}>
        <option>IN</option>
        <option>OUT</option>
        <option>ADJUST</option>
      </select>
      <input type="number" placeholder="Quantity" value={quantity} onChange={(e) => setQuantity(e.target.value)} />
      <button onClick={handleSave}>Save</button>
      {error && <p className="error">{error}</p>}
    </div>
  );
}

export default MovementForm;