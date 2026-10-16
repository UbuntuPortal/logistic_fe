import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";

const API_BASE_URL = `${process.env.NEXT_PUBLIC_LOGISTICS_BACKEND_API_URL}/api`;

async function bearer(): Promise<string | null> {
  const session = await auth();
  return session?.user?.accessToken ?? null;
}

/**
 * The platform's document PDFs are behind its Authorization header, so the
 * browser cannot fetch them directly. This route fetches the PDF server-side
 * with the session token and streams it back.
 */
export async function GET(
  _request: NextRequest,
  { params }: { params: { ref: string; type: string } }
) {
  const token = await bearer();
  if (!token) {
    return NextResponse.json({ detail: "Not authenticated" }, { status: 401 });
  }

  const url = `${API_BASE_URL}/logistics/bookings/${encodeURIComponent(
    params.ref
  )}/documents/${encodeURIComponent(params.type)}/pdf/`;

  try {
    const upstream = await fetch(url, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });

    if (!upstream.ok) {
      // 404 means the document has not been issued yet — that is a normal
      // state for a booking, not a server fault.
      const status = upstream.status === 404 ? 404 : upstream.status;
      return NextResponse.json(
        { detail: `Document ${params.type.toUpperCase()} is not available` },
        { status }
      );
    }

    const type = upstream.headers.get("content-type") ?? "application/json";
    const body = await upstream.arrayBuffer();
    return new NextResponse(body, {
      status: 200,
      headers: {
        "Content-Type": type,
        "Content-Disposition": `inline; filename="${params.ref}-${params.type}.pdf"`,
      },
    });
  } catch {
    return NextResponse.json(
      { detail: "Could not reach the booking platform" },
      { status: 502 }
    );
  }
}
