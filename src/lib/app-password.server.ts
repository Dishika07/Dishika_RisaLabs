// Optional shared password, same contract as the original edge functions:
// enforced only when the APP_PASSWORD secret is set.
export function checkAppPassword(request: Request): Response | null {
  const pass = process.env["APP_PASSWORD"];
  if (pass && request.headers.get("x-app-pass") !== pass) {
    return new Response("Unauthorised", { status: 401 });
  }
  return null;
}
