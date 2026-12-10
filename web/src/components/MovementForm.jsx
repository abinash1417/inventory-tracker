import { useState } from "react";

function MovementForm({ productId, onSaved }) {
  const [type, setType] = useState("IN");
  const [quantity, setQuantity] = useState("");
  const [error, setError] = useState("");

  function handleSave() {
    setError("");

    fetch("http://localhost:8080/products/" + productId + "/movements", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: type, quantity: Number(quantity) }),
    })
      .then((response) => {
        if (response.ok) {
          setQuantity("");
          onSaved();
        } else {
          response.json().then((data) => setError(data.message));
        }
      })
      .catch(() => setError("Cannot reach the server"));
  }

  return (
    <div className="movement-form">
      <h3>Record movement</h3>

      <select value={type} onChange={(event) => setType(event.target.value)}>
        <option value="IN">IN</option>
        <option value="OUT">OUT</option>
        <option value="ADJUST">ADJUST</option>
      </select>

      <input
        type="number"
        placeholder="Quantity"
        value={quantity}
        onChange={(event) => setQuantity(event.target.value)}
      />

      <button onClick={handleSave}>Save</button>

      {error !== "" && <p className="error">{error}</p>}
    </div>
  );
}

export default MovementForm;