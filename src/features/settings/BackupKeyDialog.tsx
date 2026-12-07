import { Copy, Download, Eye, EyeOff, TriangleAlert } from "lucide-react";
import { useState } from "react";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useIdentityService } from "@/features/identity/identity-context";
import { copyToClipboard } from "@/lib/copy-to-clipboard";
import { errorMessage } from "@/lib/error-message";

type BackupState =
  | { status: "loading" }
  | { status: "ready"; nsec: string }
  | { status: "error"; message: string };

function BackupKey({ nsec }: { nsec: string }) {
  const [isRevealed, setIsRevealed] = useState(false);
  return (
    <div className="flex items-center gap-2 rounded-lg border bg-muted/40 p-2">
      <code
        className="min-w-0 flex-1 font-mono text-xs break-all"
        data-testid="backup-key"
      >
        {isRevealed ? nsec : "•".repeat(32)}
      </code>
      <Button
        variant="ghost"
        size="icon"
        className="size-7"
        aria-label={isRevealed ? "Hide key" : "Show key"}
        onClick={() => setIsRevealed(!isRevealed)}
      >
        {isRevealed ? <EyeOff /> : <Eye />}
      </Button>
      <Button
        variant="ghost"
        size="icon"
        className="size-7"
        aria-label="Copy private key"
        onClick={() => void copyToClipboard("Private key", nsec)}
      >
        <Copy />
      </Button>
    </div>
  );
}

function BackupBody({ state }: { state: BackupState }) {
  if (state.status === "loading")
    return <p className="text-sm text-muted-foreground">Loading key…</p>;
  if (state.status === "error")
    return <p className="text-sm text-destructive">{state.message}</p>;
  return <BackupKey nsec={state.nsec} />;
}

function useBackupKey() {
  const identity = useIdentityService();
  const [state, setState] = useState<BackupState>({ status: "loading" });
  const load = (isOpen: boolean) => {
    if (!isOpen) return;
    setState({ status: "loading" });
    identity.backupKey().then(
      (nsec) =>
        setState(
          nsec
            ? { status: "ready", nsec }
            : { status: "error", message: "There's no key to back up yet." },
        ),
      (error: unknown) =>
        setState({ status: "error", message: errorMessage(error) }),
    );
  };
  return { state, load };
}

export function BackupKeyDialog() {
  const { state, load } = useBackupKey();
  return (
    <Dialog onOpenChange={load}>
      <DialogTrigger asChild>
        <Button variant="outline">
          <Download /> Export backup
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Back up your key</DialogTitle>
          <DialogDescription>
            Save this private key somewhere safe, like a password manager. It's
            the only way to update your reports from another browser.
          </DialogDescription>
        </DialogHeader>
        <Alert variant="destructive">
          <TriangleAlert />
          <AlertDescription>
            Anyone with this key can publish as you. Never share it.
          </AlertDescription>
        </Alert>
        <BackupBody state={state} />
      </DialogContent>
    </Dialog>
  );
}
