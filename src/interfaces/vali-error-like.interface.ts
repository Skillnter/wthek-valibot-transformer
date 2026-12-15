/**
 * The part of a Valibot `ValiError` this package reads.
 *
 * @example
 * ```typescript
 * const error: IValiErrorLike = { name: "ValiError", issues: [] };
 * ```
 */
export interface IValiErrorLike {
  /** Always `"ValiError"`. */
  name: string;
  /** Valibot's issues. */
  issues: unknown[];
}
