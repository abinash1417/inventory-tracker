import { MoreHorizontalIcon, PencilIcon, Trash2Icon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { TableCell, TableRow } from "@/components/ui/table";
import StockBadge from "./StockBadge";

// One table row for one product: View opens the details, the menu holds Edit and Delete
function ProductRow({ product, onSelect, onEdit, onDelete }) {
  return (
    <TableRow>
      <TableCell className="px-3 py-3 whitespace-normal sm:px-4">
        <span className="font-medium">{product.name}</span>
        {/* Phones: SKU and category go under the name instead of in their own columns */}
        <span className="block text-xs text-muted-foreground sm:hidden">
          {product.sku} · {product.categoryName}
        </span>
      </TableCell>
      <TableCell className="hidden text-muted-foreground sm:table-cell">{product.sku}</TableCell>
      <TableCell className="hidden text-muted-foreground sm:table-cell">{product.categoryName}</TableCell>
      <TableCell className="hidden text-right tabular-nums text-muted-foreground md:table-cell">{product.reorderLevel}</TableCell>
      <TableCell>
        <span className="flex flex-col-reverse items-end justify-end gap-1 sm:flex-row sm:items-center sm:gap-2">
          <StockBadge product={product} />
          {/* calculated by the API from movements */}
          <span className="font-medium tabular-nums">{product.currentStock}</span>
        </span>
      </TableCell>
      <TableCell className="pr-3 text-right sm:pr-4">
        <span className="inline-flex items-center gap-1">
          <Button variant="outline" aria-label={"View " + product.name} onClick={() => onSelect(product.id)}>View</Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon-lg" aria-label={"More actions for " + product.name}><MoreHorizontalIcon /></Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onSelect={() => onEdit(product)}><PencilIcon /> Edit</DropdownMenuItem>
              <DropdownMenuItem variant="destructive" onSelect={() => onDelete(product)}><Trash2Icon /> Delete</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </span>
      </TableCell>
    </TableRow>
  );
}

export default ProductRow;
