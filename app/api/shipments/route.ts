import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";

const API_BASE_URL = process.env.NEXT_PUBLIC_LOGISTICS_BACKEND_API_URL + "/api";

// Helper function to get auth headers from session
async function getAuthHeaders() {
  const session = await auth();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };

  console.log({ session });

  if (session?.user?.accessToken) {
    headers.Authorization = `Bearer ${session.user.accessToken}`;
  }

  return headers;
}

// GET /api/shipments - Get all shipments
export async function GET() {
  try {
    const headers = await getAuthHeaders();

    console.log({ headers });

    const response = await fetch(`${API_BASE_URL}/shipments/shipments/`, {
      method: "GET",
      headers,
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Backend API Error:", response.status, errorText);

      return NextResponse.json(
        {
          error: "Failed to fetch shipments",
          status: response.status,
          details: errorText,
        },
        { status: response.status }
      );
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error("Error fetching shipments:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// POST /api/shipments - Create new shipment
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const headers = await getAuthHeaders();

    const response = await fetch(`${API_BASE_URL}/shipments/shipments/`, {
      method: "POST",
      headers,
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error("Backend API Error:", response.status, errorData);

      return NextResponse.json(
        { error: "Failed to create shipment", details: errorData },
        { status: response.status }
      );
    }

    const data = await response.json();
    return NextResponse.json(data, { status: 201 });
  } catch (error) {
    console.error("Error creating shipment:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
