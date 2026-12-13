/**
 * Configuration options for `KitValibotTransformer` and `fromValiError`.
 *
 * @example
 * ```typescript
 * const options: IKitValibotTransformerOptions = {
 *   message: "Schema validation failed",
 *   statusCode: 422,
 * };
 * ```
 */
export interface IKitValibotTransformerOptions {
  /**
   * Custom message for the transformed error.
   *
   * @default "Valibot Validation Failed"
   */
  message?: string;

  /**
   * Custom HTTP status code for the validation error.
   *
   * @default 400 (BAD_REQUEST)
   */
  statusCode?: number;
}
