import type { IKitValibotTransformerOptions } from "../interfaces";
import { fromValiError } from "./from-vali-error.lib";

/**
 * Transforms a Valibot `ValiError` into a `KitHttpError` (status `400` by default) and
 * throws it. Any other value is thrown unchanged.
 *
 * @param {unknown} error The error to check and transform.
 * @param {IKitValibotTransformerOptions} [options] Optional message and status.
 * @throws {KitHttpError} If the error is a `ValiError`.
 * @throws {unknown} Otherwise, the original value.
 *
 * @example
 * ```typescript
 * import { KitValibotTransformer } from "@wthek/valibot-transformer";
 *
 * try {
 *   v.parse(schema, data);
 * } catch (err) {
 *   KitValibotTransformer(err); // Throws KitHttpError if ValiError, or rethrows err
 * }
 * ```
 */
export function KitValibotTransformer(
  error: unknown,
  options?: IKitValibotTransformerOptions,
): never {
  const kitError = fromValiError(error, options);
  if (kitError) throw kitError;
  throw error;
}
