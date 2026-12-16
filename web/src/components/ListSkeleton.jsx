import { Skeleton } from "@/components/ui/skeleton";

// Grey placeholder rows shown while a list loads
function ListSkeleton() {
  return (
    <div role="status" className="space-y-3 rounded-xl bg-card p-4 ring-1 ring-foreground/10">
      <span className="sr-only">Loading...</span>
      {[1, 2, 3, 4, 5, 6].map((row) => (
        <Skeleton key={row} className="h-9 w-full" />
      ))}
    </div>
  );
}

export default ListSkeleton;
