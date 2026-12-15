/**
 * One validation issue as sent to the client in `details.issues`.
 *
 * Only these fields are kept. Valibot's `input`, `received`, `requirement`, nested
 * `issues` and the `input` and `value` of each path item are dropped, because they
 * hold the request data (a password next to an invalid email, for example).
 *
 * @example
 * ```typescript
 * const issue: IKitValibotIssue = {
 *   kind: "validation",
 *   type: "email",
 *   expected: null,
 *   message: "Invalid email",
 *   path: ["user", "email"],
 * };
 * ```
 */
export interface IKitValibotIssue {
  /** `"schema"`, `"validation"` or `"transformation"`. */
  kind: string;
  /** The schema or action that failed, such as `"string"`, `"email"` or `"min_length"`. */
  type: string;
  /** What was expected, such as `"string"` or `">=8"`, or `null`. */
  expected: string | null;
  /** The issue's message, without the rejected value. */
  message: string;
  /** Keys from the root to the failing value (`[]` for the root). */
  path: (string | number)[];
}
