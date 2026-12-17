import { NextResponse, type NextRequest } from "next/server";

// Fast first line of defence for the staff area: no session cookie means
// no access. The real check (session row, expiry, disabled account) runs in
// the protected layout with requireStaff().
const SESSION_COOKIE = "dp_staff";

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isPublicAuth =
    pathname === "/admin/sign-in" ||
    pathname.startsWith("/admin/sign-in/") ||
    pathname.startsWith("/admin/set-password/");
  const hasCookie = Boolean(request.cookies.get(SESSION_COOKIE)?.value);

  if (!isPublicAuth && !hasCookie) {
    const url = request.nextUrl.clone();
    url.pathname = "/admin/sign-in";
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*"],
};
