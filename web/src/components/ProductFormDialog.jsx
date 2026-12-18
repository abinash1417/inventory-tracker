import { useState } from "react";
import { CircleAlertIcon } from "lucide-react";
import { toast } from "sonner";
import { request } from "../api";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { Spinner } from "@/components/ui/spinner";

// Same rules as ProductRequest in the API, checked first so the user gets clear messages
function validate(values) {
  const errors = {};
  if (!values.name.trim()) errors.name = "Name is required.";
  else if (values.name.length > 150) errors.name = "Use 150 characters or less.";
  if (!values.sku.trim()) errors.sku = "SKU is required.";
  else if (values.sku.length > 50) errors.sku = "Use 50 characters or less.";
  if (!values.categoryId) errors.categoryId = "Choose a category.";
  const level = Number(values.reorderLevel);
  if (values.reorderLevel === "" || !Number.isInteger(level) || level < 0) errors.reorderLevel = "Enter a whole number, 0 or more.";
  return errors;
}

// The form itself. It mounts fresh each time the dialog opens, so it always starts from `product`.
function ProductForm({ product, categories, onSaved }) {
  const [values, setValues] = useState({
    name: product?.name ?? "",
    sku: product?.sku ?? "",
    categoryId: product?.categoryId ? String(product.categoryId) : "",
    reorderLevel: product ? String(product.reorderLevel) : "0",
  });
  const [errors, setErrors] = useState({}); // per field, plus "form" for anything else
  const [saving, setSaving] = useState(false);

  function change(field, value) {
    setValues({ ...values, [field]: value });
    setErrors({ ...errors, [field]: undefined, form: undefined });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const found = validate(values);
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) {
      e.currentTarget.elements[first].focus();
      return;
    }

    setSaving(true);
    const body = {
      name: values.name.trim(),
      sku: values.sku.trim(),
      categoryId: Number(values.categoryId),
      reorderLevel: Number(values.reorderLevel),
    };
    try {
      const saved = product
        ? await request("/products/" + product.id, { method: "PUT", body })
        : await request("/products", { method: "POST", body });
      toast.success(product ? "Product updated" : "Product added", { description: saved.name });
      onSaved(saved);
    } catch (err) {
      // A duplicate SKU belongs next to the SKU box; anything else goes above the buttons
      setErrors(err.message.includes("SKU") ? { sku: err.message + "." } : { form: err.message });
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <FieldGroup>
        <Field data-invalid={!!errors.name}>
          <FieldLabel htmlFor="name">Name</FieldLabel>
          <Input id="name" className="h-10 md:text-base" value={values.name} disabled={saving} autoFocus
            onChange={(e) => change("name", e.target.value)} aria-invalid={!!errors.name} aria-describedby="name-error" />
          <FieldError id="name-error">{errors.name}</FieldError>
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field data-invalid={!!errors.sku}>
            <FieldLabel htmlFor="sku">SKU</FieldLabel>
            <Input id="sku" className="h-10 uppercase md:text-base" placeholder="HAM-001" value={values.sku} disabled={saving}
              onChange={(e) => change("sku", e.target.value.toUpperCase())} aria-invalid={!!errors.sku} aria-describedby="sku-error" />
            <FieldError id="sku-error">{errors.sku}</FieldError>
          </Field>

          <Field data-invalid={!!errors.reorderLevel}>
            <FieldLabel htmlFor="reorderLevel">Reorder level</FieldLabel>
            <Input id="reorderLevel" type="number" inputMode="numeric" min="0" className="h-10 md:text-base" value={values.reorderLevel}
              disabled={saving} onChange={(e) => change("reorderLevel", e.target.value)}
              aria-invalid={!!errors.reorderLevel} aria-describedby="reorder-hint reorder-error" />
            <FieldDescription id="reorder-hint">Below this, it shows as low stock.</FieldDescription>
            <FieldError id="reorder-error">{errors.reorderLevel}</FieldError>
          </Field>
        </div>

        <Field data-invalid={!!errors.categoryId}>
          <FieldLabel htmlFor="categoryId">Category</FieldLabel>
          <NativeSelect id="categoryId" className="w-full [&_select]:h-10 [&_select]:text-base" value={values.categoryId}
            disabled={saving} onChange={(e) => change("categoryId", e.target.value)}
            aria-invalid={!!errors.categoryId} aria-describedby="category-error">
            <NativeSelectOption value="" disabled>Choose a category</NativeSelectOption>
            {categories.map((c) => <NativeSelectOption key={c.id} value={String(c.id)}>{c.name}</NativeSelectOption>)}
          </NativeSelect>
          <FieldError id="category-error">{errors.categoryId}</FieldError>
        </Field>

        {errors.form && (
          <Alert variant="destructive">
            <CircleAlertIcon />
            <AlertDescription>{errors.form}</AlertDescription>
          </Alert>
        )}

        <DialogFooter>
          <DialogClose asChild><Button variant="outline" className="h-10" disabled={saving}>Cancel</Button></DialogClose>
          <Button type="submit" className="h-10" disabled={saving}>
            {saving && <Spinner data-icon="inline-start" />}
            {saving ? "Saving..." : product ? "Save changes" : "Add product"}
          </Button>
        </DialogFooter>
      </FieldGroup>
    </form>
  );
}

// Add (product = null) or edit (product = the one to change). Stock is not edited here: it comes from movements.
function ProductFormDialog({ open, product, categories, onClose, onSaved }) {
  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{product ? "Edit product" : "Add product"}</DialogTitle>
          <DialogDescription>
            {product ? "Change the details. Stock changes go through movements." : "New products start with 0 stock. Record a movement to add stock."}
          </DialogDescription>
        </DialogHeader>
        <ProductForm product={product} categories={categories} onSaved={onSaved} />
      </DialogContent>
    </Dialog>
  );
}

export default ProductFormDialog;
