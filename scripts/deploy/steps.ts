export type StepStatus = "done" | "skipped" | "failed";

export interface StepResult {
  name: string;
  status: StepStatus;
  detail: string;
}

/** A step runs and reports its outcome; it never throws. */
export async function runStep(
  name: string,
  skipReason: string | null,
  action: () => Promise<string>,
): Promise<StepResult> {
  if (skipReason) return { name, status: "skipped", detail: skipReason };
  try {
    return { name, status: "done", detail: await action() };
  } catch (error) {
    // Recorded and reported in the summary; the deploy exits non-zero.
    return { name, status: "failed", detail: describe(error) };
  }
}

/** Includes the cause, since fetch reports only "fetch failed" without it. */
function describe(error: unknown): string {
  if (!(error instanceof Error)) return String(error);
  return error.cause
    ? `${error.message} (${describe(error.cause)})`
    : error.message;
}
