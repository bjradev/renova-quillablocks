export function getFieldError(errors: unknown[]): string | undefined {
  const error = errors[0];
  if (!error) return undefined;
  if (typeof error === "string") return error;
  if (
    typeof error === "object" &&
    error !== null &&
    "message" in error &&
    typeof error.message === "string"
  ) {
    return error.message;
  }
  return undefined;
}
