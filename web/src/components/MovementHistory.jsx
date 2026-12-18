import { MOVEMENT_TYPES } from "../movementTypes";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

// "2026-12-08T10:00:00" -> short date and time in the user's own format
function formatDate(value) {
  return new Date(value).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
}

// All movements of one product, newest first (the API sorts them)
function MovementHistory({ movements }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle><h2>Movement history</h2></CardTitle>
      </CardHeader>
      <CardContent>
        {/* Empty state */}
        {movements.length === 0 ? (
          <p className="text-muted-foreground">No movements yet. Record the first one with the form.</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Type</TableHead>
                <TableHead className="text-right">Change</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {movements.map((m) => (
                <TableRow key={m.id}>
                  <TableCell className="py-3 whitespace-normal text-muted-foreground">{formatDate(m.createdAt)}</TableCell>
                  <TableCell><Badge variant="secondary">{MOVEMENT_TYPES[m.type]}</Badge></TableCell>
                  <TableCell className={"text-right font-medium tabular-nums " + (m.quantityChange > 0 ? "text-green-800 dark:text-green-400" : "text-red-700 dark:text-red-400")}>
                    {m.quantityChange > 0 ? "+" + m.quantityChange : m.quantityChange}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}

export default MovementHistory;
