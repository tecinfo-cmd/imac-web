import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

import { readSession } from "./utils/readSession";

export default function middleware(req: NextRequest) {
  const user = req.cookies.get("email")?.value &&
    readSession(req.cookies.get("@IMAC:T")?.value);
  const { pathname } = req.nextUrl;
  const isLoginPage = pathname === "/auth";
  const isPublicDcsPage = pathname === "/getDcsStatus";

  if (!user && !isLoginPage && !isPublicDcsPage) {
    return NextResponse.redirect(new URL("/auth", req.url));
  }

  if (user && isLoginPage) {
    return NextResponse.redirect(new URL("/dashboard", req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/propriedade/:path*",
    "/analise-ambiental/:path*",
    "/buyVoucher",
    "/validVoucher",
    "/enrollmentFee",
    "/auth",
    "/getDcsStatus",
  ],
};
