import { useState } from "react";
import { CircleCheckIcon } from "lucide-react";
import { API } from "../api";
import { MOVEMENT_TYPES } from "../movementTypes";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { Spinner } from "@/components/ui/spinner";

const HINTS = {
  IN: "Adds to the current stock.",
  OUT: "Takes away from the current stock.",
  ADJUST: "Corrects the stock. Use a minus number to lower it.",
};

// Same rules as the API, checked first so the user gets a clear message
function checkQuantity(type, quantity) {
  if (quantity === "") return "Quantity is required.";
  const number = Number(quantity);
  if (!Number.isInteger(number)) return "Enter a whole number.";
  if (type === "ADJUST" && number === 0) return "Quantity cannot be 0.";
  if (type !== "ADJUST" && number <= 0) return "Enter a number above 0.";
  return "";
}

// Records IN, OUT or ADJUST for one product and shows API errors (e.g. stock below zero)
function MovementForm({ productId, onSaved }) {
  const [type, setType] = useState("IN");
  const [quantity, setQuantity] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false); // shows the success message

  async function handleSubmit(e) {
    e.preventDefault(); // stop the browser from reloading the page
    setSaved(false);

    const problem = checkQuantity(type, quantity);
    setError(problem);
    if (problem) {
      e.currentTarget.elements.quantity.focus();
      return;
    }

    setSaving(true);
    try {
      const response = await fetch(API + "/products/" + productId + "/movements", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type, quantity: Number(quantity) }), // the API makes OUT negative
      });

      if (response.ok) {
        setQuantity(""); // clear the box
        setSaved(true);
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
      setError("Cannot reach the server.");
    } finally {
      setSaving(false); // runs on success and on error
    }
  }

  // Update one field and remove the old messages
  function handleChange(setValue, value) {
    setValue(value);
    setError("");
    setSaved(false);
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle><h2>Record movement</h2></CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} noValidate>
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="type">Type</FieldLabel>
              <NativeSelect
                id="type"
                className="w-full [&_select]:h-10 [&_select]:text-base"
                value={type}
                onChange={(e) => handleChange(setType, e.target.value)}
                disabled={saving}
                aria-describedby="type-hint"
              >
                {Object.entries(MOVEMENT_TYPES).map(([value, label]) => (
                  <NativeSelectOption key={value} value={value}>{label}</NativeSelectOption>
                ))}
              </NativeSelect>
              <FieldDescription id="type-hint">{HINTS[type]}</FieldDescription>
            </Field>

            <Field data-invalid={!!error}>
              <FieldLabel htmlFor="quantity">Quantity</FieldLabel>
              <Input
                id="quantity"
                type="number"
                // Number keypad on phones; ADJUST keeps the default because it needs a minus key
                inputMode={type === "ADJUST" ? undefined : "numeric"}
                className="h-10 md:text-base"
                value={quantity}
                onChange={(e) => handleChange(setQuantity, e.target.value)}
                disabled={saving}
                aria-invalid={!!error}
                aria-describedby="quantity-error"
              />
              <FieldError id="quantity-error">{error}</FieldError>
            </Field>

            <Button type="submit" className="h-10 w-full" disabled={saving}>
              {saving && <Spinner data-icon="inline-start" />}
              {saving ? "Saving..." : "Save movement"}
            </Button>
          </FieldGroup>

          {/* Always on the page, so screen readers announce the message when it appears */}
          <div role="status">
            {saved && (
              <p className="mt-3 flex items-center gap-2 text-green-800 dark:text-green-400">
                <CircleCheckIcon className="size-4" /> Movement saved.
              </p>
            )}
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

export default MovementForm;
