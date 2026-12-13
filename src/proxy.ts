import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { isPremiereGuidesLocalPreviewEnabled } from "@/lib/premiere/localPreviewGate";

export function proxy(_request: NextRequest) {
  void _request;
  if (!isPremiereGuidesLocalPreviewEnabled()) {
    return new NextResponse("Not Found", {
      status: 404,
      headers: {
        "content-type": "text/plain; charset=utf-8",
        "x-robots-tag": "noindex, nofollow",
      },
    });
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/app/premiere/entrainement",
    "/app/premiere/entrainement/:path*",
  ],
};
