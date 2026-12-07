import { RefreshCw } from "lucide-react";
import { toast } from "sonner";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { useIdentityService } from "@/features/identity/identity-context";
import { errorMessage } from "@/lib/error-message";

export function NewIdentityDialog() {
  const identity = useIdentityService();
  const create = () =>
    identity.createNewIdentity().then(
      () => toast.success("New identity created"),
      (error: unknown) =>
        toast.error(`Couldn't create an identity: ${errorMessage(error)}`),
    );
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="outline">
          <RefreshCw /> Create new identity
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Create a new identity?</AlertDialogTitle>
          <AlertDialogDescription>
            Your current key is removed from this browser. Unless you've backed
            it up, you won't be able to update reports you've already published.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            onClick={() => void create()}
          >
            Create new identity
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
