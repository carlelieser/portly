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

function ImportKeyHeader({ hasKey }: { hasKey: boolean }) {
  return (
    <DialogHeader>
      <DialogTitle>Import a key</DialogTitle>
      <DialogDescription>
        {hasKey
          ? "This replaces the key in this browser. Back up the current one first if you still need it."
          : "Paste a private key you backed up earlier."}
      </DialogDescription>
    </DialogHeader>
  );
}

function ImportKeyForm({
  hasKey,
  onDone,
}: {
  hasKey: boolean;
  onDone: () => void;
}) {
  const identity = useIdentityService();
  const [nsec, setNsec] = useState("");
  const [error, setError] = useState<string | null>(null);
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    try {
      await identity.importKey(nsec);
      onDone();
      toast.success("Key imported");
    } catch (failure) {
      setError(errorMessage(failure));
    }
  };
  return (
    <form onSubmit={(event) => void submit(event)} className="space-y-4">
      <ImportKeyHeader hasKey={hasKey} />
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
  );
}

export function ImportKeyDialog({ hasKey }: { hasKey: boolean }) {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="outline">
          <Upload /> Import key
        </Button>
      </DialogTrigger>
      <DialogContent>
        {isOpen ? (
          <ImportKeyForm hasKey={hasKey} onDone={() => setIsOpen(false)} />
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
