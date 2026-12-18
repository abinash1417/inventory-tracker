import { useState } from "react";
import { ArrowRightIcon, FolderIcon, FolderOpenIcon, MoreHorizontalIcon, PencilIcon, PlusIcon, Trash2Icon } from "lucide-react";
import { toast } from "sonner";
import { request } from "../api";
import { isLow } from "../stock";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import ConfirmDeleteDialog from "./ConfirmDeleteDialog";

// Name form for add and rename. Mounts fresh each time the dialog opens.
function CategoryForm({ category, onSaved }) {
  const [name, setName] = useState(category?.name ?? "");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    const trimmed = name.trim();
    const problem = !trimmed ? "Name is required." : trimmed.length > 100 ? "Use 100 characters or less." : "";
    setError(problem);
    if (problem) return;

    setSaving(true);
    try {
      const body = { name: trimmed };
      const saved = category
        ? await request("/categories/" + category.id, { method: "PUT", body })
        : await request("/categories", { method: "POST", body });
      toast.success(category ? "Category renamed" : "Category added", { description: saved.name });
      onSaved();
    } catch (err) {
      setError(err.message + ".");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <FieldGroup>
        <Field data-invalid={!!error}>
          <FieldLabel htmlFor="category-name">Name</FieldLabel>
          <Input id="category-name" className="h-10 md:text-base" value={name} disabled={saving} autoFocus
            onChange={(e) => { setName(e.target.value); setError(""); }}
            aria-invalid={!!error} aria-describedby="category-name-error" />
          <FieldError id="category-name-error">{error}</FieldError>
        </Field>
        <DialogFooter>
          <DialogClose asChild><Button variant="outline" className="h-10" disabled={saving}>Cancel</Button></DialogClose>
          <Button type="submit" className="h-10" disabled={saving}>
            {saving && <Spinner data-icon="inline-start" />}
            {saving ? "Saving..." : category ? "Save" : "Add category"}
          </Button>
        </DialogFooter>
      </FieldGroup>
    </form>
  );
}

// One category as a card: its size, how many products need restocking, and a way into them
function CategoryCard({ category, lowCount, onView, onRename, onDelete }) {
  const empty = category.productCount === 0;
  return (
    <Card className="gap-4">
      <CardHeader>
        <div className="mb-1 flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary" aria-hidden="true">
          <FolderIcon className="size-4" />
        </div>
        <CardTitle className="truncate"><h2 className="truncate">{category.name}</h2></CardTitle>
        <CardDescription>
          {category.productCount} product{category.productCount === 1 ? "" : "s"}
          {lowCount > 0 && <span className="text-amber-700 dark:text-amber-400"> · {lowCount} low</span>}
        </CardDescription>
        <CardAction>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon-lg" className="-mt-1 -mr-2" aria-label={"Actions for " + category.name}><MoreHorizontalIcon /></Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onSelect={onRename}><PencilIcon /> Rename</DropdownMenuItem>
              {/* Disabled with the reason, instead of letting the API answer 409 */}
              <DropdownMenuItem variant="destructive" disabled={!empty} onSelect={onDelete}>
                <Trash2Icon /> {empty ? "Delete" : "Delete (has products)"}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </CardAction>
      </CardHeader>
      <CardFooter className="mt-auto">
        <Button variant="outline" className="h-10 w-full justify-between" disabled={empty} onClick={onView}
          aria-label={empty ? category.name + " has no products yet" : "View products in " + category.name}>
          {empty ? "No products yet" : "View products"} {!empty && <ArrowRightIcon data-icon="inline-end" />}
        </Button>
      </CardFooter>
    </Card>
  );
}

// Categories as cards, with add, rename and delete. App owns the list and reloads it via onChanged.
function CategoriesPage({ categories, products, loading, onChanged, onViewProducts }) {
  const [editing, setEditing] = useState(undefined); // undefined = closed, null = new, object = rename
  const [deleting, setDeleting] = useState(null);

  async function deleteCategory() {
    await request("/categories/" + deleting.id, { method: "DELETE" });
    toast.success("Category deleted", { description: deleting.name });
    onChanged();
  }

  // Low-stock count per category id, from the products App already loaded
  const lowByCategory = {};
  for (const p of (products ?? []).filter(isLow)) lowByCategory[p.categoryId] = (lowByCategory[p.categoryId] ?? 0) + 1;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-muted-foreground">Group products. A category can be deleted once it has no products.</p>
        <Button className="h-10" onClick={() => setEditing(null)}>
          <PlusIcon data-icon="inline-start" /> Add category
        </Button>
      </div>

      {loading && categories.length === 0 ? (
        <div role="status" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <span className="sr-only">Loading...</span>
          {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-44 rounded-xl" />)}
        </div>
      ) : categories.length === 0 ? (
        <Empty className="bg-card py-12 ring-1 ring-foreground/10">
          <EmptyHeader>
            <EmptyMedia variant="icon"><FolderOpenIcon /></EmptyMedia>
            <EmptyTitle>No categories yet</EmptyTitle>
            <EmptyDescription>Add a category before adding products.</EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {categories.map((c) => (
            <li key={c.id} className="grid">
              <CategoryCard
                category={c}
                lowCount={lowByCategory[c.id] ?? 0}
                onView={() => onViewProducts(c.id)}
                onRename={() => setEditing(c)}
                onDelete={() => setDeleting(c)}
              />
            </li>
          ))}
        </ul>
      )}

      <Dialog open={editing !== undefined} onOpenChange={(open) => !open && setEditing(undefined)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{editing ? "Rename category" : "Add category"}</DialogTitle>
            <DialogDescription>Category names must be unique.</DialogDescription>
          </DialogHeader>
          <CategoryForm category={editing} onSaved={() => { setEditing(undefined); onChanged(); }} />
        </DialogContent>
      </Dialog>

      <ConfirmDeleteDialog
        open={deleting !== null}
        title={"Delete " + (deleting?.name ?? "") + "?"}
        description="This category will be removed permanently."
        onConfirm={deleteCategory}
        onClose={() => setDeleting(null)}
      />
    </div>
  );
}

export default CategoriesPage;
