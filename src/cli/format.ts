// format.ts — output rendering for the CLI surfaces. JSON is the DEFAULT because the
// agents' harnesses parse it (gold-demo §2); `--format text` is for a human at a
// terminal. Nothing here decides anything — it only renders a value already computed.

export type Format = "json" | "text";

export function render(value: unknown, format: Format): string {
  if (format === "text") return text(value);
  return JSON.stringify(value, null, 2);
}

/** A flat, human-readable rendering. Objects become `key: value` lines; everything
 *  else is stringified. Deliberately shallow — the demo does its own pretty-printing. */
function text(value: unknown): string {
  if (value === null || typeof value !== "object") return String(value);
  if (Array.isArray(value)) return value.map((v) => text(v)).join("\n");
  return Object.entries(value as Record<string, unknown>)
    .map(([k, v]) => `${k}: ${typeof v === "object" && v !== null ? JSON.stringify(v) : String(v)}`)
    .join("\n");
}
