// Stopgap access gate for the internal human-review page
// (apps/web/src/app/internal/review) — a single shared secret compared
// against a cookie, not real per-user auth. Proportionate for "just Olivia
// reviewing for now" (see docs/content-safety-architecture.md section 5);
// apps/web has no Cognito wiring yet at all (infra/terraform/modules/auth's
// pool exists but nothing in this app uses it), so real login is a bigger,
// separate lift — revisit if/when more reviewers need their own accounts.
export const REVIEW_SESSION_COOKIE = "skillzy_review_session";

export function isReviewCodeValid(code: string | undefined): boolean {
  const expected = process.env.REVIEW_ACCESS_CODE;
  return Boolean(expected) && code === expected;
}
