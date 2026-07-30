import { NextRequest, NextResponse } from "next/server";

const TOKEN_KEYS = ["old_session", "session_id", "sessionId", "token", "access_token", "accessToken", "bearer_token", "bearerToken"];

export async function GET(request: NextRequest) {
  const token = TOKEN_KEYS.map((key) => request.nextUrl.searchParams.get(key)).find(Boolean);
  const requested = request.nextUrl.searchParams.get("url") || "/?login=success";
  const destination = new URL(requested, request.nextUrl.origin);

  if (destination.origin !== request.nextUrl.origin) {
    return NextResponse.json({ detail: "Invalid Coherta return URL" }, { status: 400 });
  }
  if (!token) {
    return NextResponse.redirect(new URL("/?login=failed", request.nextUrl.origin));
  }

  destination.hash = `session_id=${encodeURIComponent(token)}`;
  const response = NextResponse.redirect(destination);
  response.cookies.set("coherta_access_token", token, {
    httpOnly: true,
    secure: request.nextUrl.protocol === "https:",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
  return response;
}


