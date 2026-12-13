import type { IKitValibotIssue } from "../interfaces";

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

const asString = (value: unknown, fallback: string): string =>
  typeof value === "string" ? value : fallback;

/**
 * Valibot writes a primitive input into `received` as its value (`"hunter2"`, `42`);
 * any other input as a type or class name (`Object`, `undefined`).
 */
const PRIMITIVES = ["string", "number", "bigint", "boolean"];

/**
 * Removes the rejected value from Valibot's default message:
 * `Invalid format: Expected /.../ but received "hunter2"` becomes
 * `Invalid format: Expected /.../`, and `Invalid email: Received "bob@"` becomes
 * `Invalid email`. Custom messages are returned as they are.
 *
 * @param {Record<string, unknown>} issue A Valibot issue.
 * @returns {string} The message to send.
 */
function safeMessage(issue: Record<string, unknown>): string {
  const message = asString(issue.message, "Invalid input");
  const { received, input } = issue;
  if (typeof received !== "string" || PRIMITIVES.indexOf(typeof input) === -1) {
    return message;
  }

  const withExpected = ` but received ${received}`;
  if (message.startsWith("Invalid ") && message.endsWith(withExpected)) {
    return message.slice(0, -withExpected.length);
  }
  const withoutExpected = /^(Invalid [^:]+): Received /.exec(message);
  if (
    withoutExpected &&
    message === `${withoutExpected[1]}: Received ${received}`
  ) {
    return withoutExpected[1];
  }
  return message;
}

/**
 * Turns a path item's key into a string or number; other keys (Map keys, for example)
 * become their `String()` form, which never holds the object's contents.
 *
 * @param {unknown} item A Valibot path item.
 * @returns {string | number} The key.
 */
function pathKey(item: unknown): string | number {
  const key = isRecord(item) ? item.key : undefined;
  return typeof key === "string" || typeof key === "number" ? key : String(key);
}

/**
 * Keeps only the fields of a Valibot issue that are safe to send to a client: `kind`,
 * `type`, `expected`, `message` (without the rejected value) and the keys of `path`.
 *
 * @param {unknown} issue A Valibot issue.
 * @returns {IKitValibotIssue} The issue to send.
 *
 * @example
 * ```typescript
 * import { sanitizeValibotIssue } from "@wthek/valibot-transformer";
 *
 * error.issues.map(sanitizeValibotIssue);
 * ```
 */
export function sanitizeValibotIssue(issue: unknown): IKitValibotIssue {
  const record = isRecord(issue) ? issue : {};
  return {
    kind: asString(record.kind, "unknown"),
    type: asString(record.type, "unknown"),
    expected: typeof record.expected === "string" ? record.expected : null,
    message: safeMessage(record),
    path: Array.isArray(record.path) ? record.path.map(pathKey) : [],
  };
}
