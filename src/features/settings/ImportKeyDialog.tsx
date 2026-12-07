import { Upload } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useIdentityService } from "@/features/identity/identity-context";
import { errorMessage } from "@/lib/error-message";

export function ImportKeyDialog({ hasKey }: { hasKey: boolean }) {
  const identity = useIdentityService();
  const [isOpen, setIsOpen] = useState(false);
  const [nsec, setNsec] = useState("");
  const [error, setError] = useState<string | null>(null);
  const openChange = (open: boolean) => {
    setIsOpen(open);
    setNsec("");
    setError(null);
  };
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    try {
      await identity.importKey(nsec);
      openChange(false);
      toast.success("Key imported");
    } catch (failure) {
      setError(errorMessage(failure));
    }
  };
  return (
    <Dialog open={isOpen} onOpenChange={openChange}>
      <DialogTrigger asChild>
        <Button variant="outline">
          <Upload /> Import key
        </Button>
      </DialogTrigger>
      <DialogContent>
        <form onSubmit={(event) => void submit(event)} className="space-y-4">
          <DialogHeader>
            <DialogTitle>Import a key</DialogTitle>
            <DialogDescription>
              {hasKey
                ? "This replaces the key in this browser. Back up the current one first if you still need it."
                : "Paste a private key you backed up earlier."}
            </DialogDescription>
          </DialogHeader>
          <Field data-invalid={error ? true : undefined}>
            <FieldLabel htmlFor="import-nsec">Private key (nsec)</FieldLabel>
            <Input
              id="import-nsec"
              type="password"
              autoComplete="off"
              value={nsec}
              aria-invalid={error ? true : undefined}
              onChange={(event) => setNsec(event.target.value)}
            />
            {error ? <FieldError>{error}</FieldError> : null}
          </Field>
          <DialogFooter>
            <Button type="submit" disabled={nsec.trim() === ""}>
              Import
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
