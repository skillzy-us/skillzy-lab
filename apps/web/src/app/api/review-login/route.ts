import { REVIEW_SESSION_COOKIE, isReviewCodeValid } from "@/lib/reviewAuth";

export async function POST(request: Request) {
  let body: { code?: string };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "invalid JSON body" }, { status: 400 });
  }

  if (!isReviewCodeValid(body.code)) {
    return Response.json({ error: "incorrect code" }, { status: 401 });
  }

  const response = Response.json({ ok: true });
  response.headers.append(
    "set-cookie",
    `${REVIEW_SESSION_COOKIE}=${encodeURIComponent(body.code!)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${60 * 60 * 12}`
  );
  return response;
}
