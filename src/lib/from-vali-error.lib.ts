import { KitHttpError } from "http-error-kit";
import { BAD_REQUEST } from "http-response-status-code";
import type { IKitValibotTransformerOptions } from "../interfaces";
import { isValiError, sanitizeValibotIssue } from "../utils";

/**
 * Converts a Valibot `ValiError` into a `KitHttpError` without throwing.
 * Returns `null` if the value is not a `ValiError`.
 *
 * `details.issues` holds only `kind`, `type`, `expected`, `message` and the path keys
 * of each issue, never the request data. The full issues stay on the original error
 * for logging.
 *
 * @param {unknown} error The error to check and transform.
 * @param {IKitValibotTransformerOptions} [options] Optional message and status.
 * @returns {KitHttpError | null} The transformed `KitHttpError`, or `null` if not a `ValiError`.
 *
 * @example
 * ```typescript
 * import { fromValiError } from "@wthek/valibot-transformer";
 *
 * const kitError = fromValiError(error, { message: "Invalid Input" });
 * if (kitError) {
 *   // handle kitError
 * }
 * ```
 */
export function fromValiError(
  error: unknown,
  options?: IKitValibotTransformerOptions,
): KitHttpError | null {
  if (!isValiError(error)) return null;

  const { message = "Valibot Validation Failed", statusCode = BAD_REQUEST } =
    options ?? {};
  return new KitHttpError(statusCode, message, {
    issues: error.issues.map(sanitizeValibotIssue),
  });
}
