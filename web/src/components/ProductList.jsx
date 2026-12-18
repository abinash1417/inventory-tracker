import { PackageSearchIcon } from "lucide-react";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Table, TableBody, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import ProductRow from "./ProductRow";

// Table of products, or a message when there are none (the "empty" state)
function ProductList({ products, onSelect, onEdit, onDelete, emptyTitle, emptyText }) {
  if (products.length === 0) {
    return (
      <Empty className="bg-card py-12 ring-1 ring-foreground/10">
        <EmptyHeader>
          <EmptyMedia variant="icon"><PackageSearchIcon /></EmptyMedia>
          <EmptyTitle>{emptyTitle}</EmptyTitle>
          <EmptyDescription>{emptyText}</EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl bg-card ring-1 ring-foreground/10">
      <Table>
        <TableHeader className="bg-muted/50">
          <TableRow>
            <TableHead className="px-3 sm:px-4">Name</TableHead>
            <TableHead className="hidden sm:table-cell">SKU</TableHead>
            <TableHead className="hidden sm:table-cell">Category</TableHead>
            <TableHead className="hidden text-right md:table-cell">Reorder level</TableHead>
            <TableHead className="text-right">Stock</TableHead>
            <TableHead><span className="sr-only">Actions</span></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {/* One ProductRow per product */}
          {products.map((product) => (
            <ProductRow key={product.id} product={product} onSelect={onSelect} onEdit={onEdit} onDelete={onDelete} />
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

export default ProductList;
