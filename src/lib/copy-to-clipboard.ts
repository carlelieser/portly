import { toast } from "sonner";

export async function copyToClipboard(label: string, value: string) {
  try {
    await navigator.clipboard.writeText(value);
    toast.success(`${label} copied`);
  } catch (error) {
    toast.error(
      `Couldn't copy ${label}: ${error instanceof Error ? error.message : "clipboard unavailable"}`,
    );
  }
}
