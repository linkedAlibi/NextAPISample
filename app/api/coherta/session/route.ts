import { NextRequest, NextResponse } from "next/server";

const API_BASE = process.env.COHERTA_API_BASE_URL || "https://api.coherta.com";
const COOKIE = "coherta_access_token";

async function api(path: string, init: RequestInit = {}) {
  const response = await fetch(`${API_BASE}${path}`, { ...init, cache: "no-store", headers: { Accept: "application/json", ...init.headers } });
  const body = await response.json().catch(() => ({ detail: "Unexpected response from Coherta" }));
  if (!response.ok) throw Object.assign(new Error(body.detail || "Coherta request failed"), { status: response.status });
  return body;
}

function setSession(response: NextResponse, token: string, secure = true) {
  response.cookies.set(COOKIE, token, { httpOnly: true, secure, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 30 });
  return response;
}

export async function POST(request: NextRequest) {
  try {
    const input = await request.json();
    if (input.action === "restore") {
      const sessionId = String(input.sessionId || "").trim();
      if (!sessionId) return NextResponse.json({ detail: "Missing session" }, { status: 400 });
      await api("/users/me", { headers: { Authorization: `Bearer ${sessionId}` } });
      return setSession(NextResponse.json({ ok: true, restored: true }), sessionId, request.nextUrl.protocol === "https:");
    }
    if (input.action === "signup") {
      const created = await api("/users/create", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: input.email, password: input.password, name: input.name, account_type: "business", company_name: input.companyName || input.name, token: true }) });
      const token = created.token || created.session_id;
      if (!token) throw new Error("Account created, but no session was returned");
      return setSession(NextResponse.json({ ok: true, created: true }), token, request.nextUrl.protocol === "https:");
    }
    const tokenResult = await api("/token", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ username: input.email, password: input.password }) });
    return setSession(NextResponse.json({ ok: true }), tokenResult.access_token, request.nextUrl.protocol === "https:");
  } catch (error) {
    const e = error as Error & { status?: number };
    return NextResponse.json({ detail: e.message }, { status: e.status || 500 });
  }
}

export async function GET(request: NextRequest) {
  const token = request.cookies.get(COOKIE)?.value;
  if (!token) return NextResponse.json({ authenticated: false }, { status: 401 });
  const headers = { Authorization: `Bearer ${token}` };
  const days = Math.max(7, Math.min(365, Number(request.nextUrl.searchParams.get("days") || 28)));
  const companyId = Math.max(0, Number(request.nextUrl.searchParams.get("companyId") || 0));
  try {
    const [user, companies, linkedin, personalAnalytics, companyAnalytics] = await Promise.all([
      api("/users/me", { headers }),
      api("/users/me/companies", { headers }),
      api("/apps/linkedin/connect", { headers }).catch((e) => e.status === 404 ? { status: null } : Promise.reject(e)),
      api(`/dashboard/linkedin?scope=personal&days=${days}`, { headers }).catch((e) => e.status === 404 ? null : Promise.reject(e)),
      api(`/dashboard/linkedin?scope=company&days=${days}${companyId ? `&company_id=${companyId}` : ""}`, { headers }).catch((e) => e.status === 404 ? null : Promise.reject(e)),
    ]);
    return NextResponse.json({ authenticated: true, user, accountCompanies: companies, companies: companyAnalytics?.pages || [], company: companyAnalytics?.company || null, linkedin, personalAnalytics, companyAnalytics });
  } catch (error) {
    const e = error as Error & { status?: number };
    const response = NextResponse.json({ authenticated: false, detail: e.message }, { status: e.status || 500 });
    if (e.status === 401) response.cookies.delete(COOKIE);
    return response;
  }
}

export async function DELETE() {
  const response = NextResponse.json({ ok: true });
  response.cookies.delete(COOKIE);
  return response;
}






