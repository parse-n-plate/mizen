export type RecipeErrorCode = "validation_error" | "not_found" | "revision_conflict";

/** An expected failure the agent can act on. Anything else is reported as an internal error. */
export class RecipeToolError extends Error {
  constructor(
    readonly code: RecipeErrorCode,
    message: string,
    readonly details: Record<string, unknown> = {}
  ) {
    super(message);
    this.name = "RecipeToolError";
  }
}
