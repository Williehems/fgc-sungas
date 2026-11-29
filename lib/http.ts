import { NextResponse } from "next/server";

/**
 * Redirect after a native `<form method="post">`.
 *
 * `redirect()` from next/navigation answers **307** in a route handler, which
 * preserves the POST method: the browser re-submits the form to the redirect
 * target, so a refresh replays the mutation and the history entry is a POST.
 * A **303** tells the browser to switch to GET for the destination — the
 * correct semantics for "the POST is done, now go look at the result".
 */
export function redirectAfterPost(req: Request, path: string) {
  return NextResponse.redirect(new URL(path, req.url), 303);
}
