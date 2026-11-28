import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";

const API_BASE_URL = `${process.env.NEXT_PUBLIC_LOGISTICS_BACKEND_API_URL}/api`;

async function bearer(): Promise<string | null> {
  const session = await auth();
  return session?.user?.accessToken ?? null;
}

/**
 * Invoice PDFs live behind the platform's Authorization header, so they are
 * proxied here rather than opened directly from the browser.
 */
export async function GET(
  _request: NextRequest,
  { params }: { params: { ref: string } }
) {
  const token = await bearer();
  if (!token) {
    return NextResponse.json({ detail: "Not authenticated" }, { status: 401 });
  }

  const url = `${API_BASE_URL}/logistics/invoices/${encodeURIComponent(params.ref)}/pdf`;

  try {
    const upstream = await fetch(url, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });

    if (!upstream.ok) {
      return NextResponse.json(
        { detail: "Invoice PDF is not available" },
        { status: upstream.status === 404 ? 404 : upstream.status }
      );
    }

    const body = await upstream.arrayBuffer();
    return new NextResponse(body, {
      status: 200,
      headers: {
        "Content-Type":
          upstream.headers.get("content-type") ?? "application/pdf",
        "Content-Disposition": `inline; filename="${params.ref}.pdf"`,
      },
    });
  } catch {
    return NextResponse.json(
      { detail: "Could not reach the booking platform" },
      { status: 502 }
    );
  }
}
