import type { IValiErrorLike } from "../interfaces";

/**
 * Recognises a Valibot validation error by its shape, not with Valibot's
 * `isValiError` (an `instanceof` check): an app may load a different copy or build of
 * Valibot (ES module or CommonJS) than this package would import, and `instanceof`
 * fails across them.
 *
 * @param {unknown} error The value to check.
 * @returns {boolean} `true` if the value is a Valibot validation error.
 *
 * @example
 * ```typescript
 * import { isValiError } from "@wthek/valibot-transformer";
 *
 * if (isValiError(err)) console.log(err.issues.length);
 * ```
 */
export function isValiError(error: unknown): error is IValiErrorLike {
  if (typeof error !== "object" || error === null) return false;
  const { name, issues } = error as { name?: unknown; issues?: unknown };
  return name === "ValiError" && Array.isArray(issues);
}
