import { Plus } from "lucide-react";
import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import type { RelaySetting } from "@/features/preferences/preferences";
import { checkRelayUrl } from "@/features/relays/relay-config";

interface AddRelayFormProps {
  relays: RelaySetting[];
  onAdd: (url: string) => void;
}

export function AddRelayForm({ relays, onAdd }: AddRelayFormProps) {
  const [input, setInput] = useState("");
  const [error, setError] = useState<string | null>(null);
  const submit = (event: FormEvent) => {
    event.preventDefault();
    const check = checkRelayUrl(input, relays);
    if (!check.ok) {
      setError(check.message);
      return;
    }
    onAdd(check.url);
    setInput("");
    setError(null);
  };
  return (
    <form onSubmit={submit} noValidate>
      <Field data-invalid={error ? true : undefined}>
        <FieldLabel htmlFor="add-relay">Add relay</FieldLabel>
        <div className="flex gap-2">
          <Input
            id="add-relay"
            placeholder="wss://relay.example.com"
            value={input}
            aria-invalid={error ? true : undefined}
            onChange={(event) => setInput(event.target.value)}
          />
          <Button type="submit" variant="outline">
            <Plus /> Add
          </Button>
        </div>
        {error ? <FieldError>{error}</FieldError> : null}
      </Field>
    </form>
  );
}
