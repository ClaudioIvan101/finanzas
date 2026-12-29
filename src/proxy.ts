import type { NextRequest } from "next/server";
import { getAuth } from "@/lib/auth";

export default function proxy(request: NextRequest) {
  return getAuth().middleware({
    loginUrl: "/auth/sign-in",
    publicRoutes: ["/", "/login", "/register", "/api/health", "/api/telegram"],
  })(request);
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
