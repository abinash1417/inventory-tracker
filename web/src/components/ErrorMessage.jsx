import { CircleAlertIcon } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

// Error box with a "Try again" button
function ErrorMessage({ message, onRetry }) {
  return (
    <Alert variant="destructive" className="items-center">
      <CircleAlertIcon />
      <AlertDescription className="flex flex-wrap items-center justify-between gap-2">
        {message}
        <Button variant="outline" className="text-foreground" onClick={onRetry}>Try again</Button>
      </AlertDescription>
    </Alert>
  );
}

export default ErrorMessage;
