/**
 * Thrown by data-layer writes when the target row does not exist (or is in the
 * trash). Route handlers map it to a 404 instead of the generic 500, so an
 * admin editing a deleted or mistyped id gets an honest answer.
 */
export class NotFoundError extends Error {
  constructor(message = "Not found") {
    super(message);
    this.name = "NotFoundError";
  }
}
