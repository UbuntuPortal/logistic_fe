import { NextResponse } from "next/server";
import { auth } from "@/auth"; // Your auth.ts file

const API_BASE_URL = process.env.NEXT_PUBLIC_LOGISTICS_BACKEND_API_URL + "/api";

// Helper function to get auth headers from session
async function getAuthHeaders() {
  const session = await auth();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };

  if (session?.user?.accessToken) {
    headers.Authorization = `Bearer ${session.user.accessToken}`;
  }

  return headers;
}

// POST /api/shipments/scheduled-task - Run scheduled task
export async function POST() {
  try {
    const headers = await getAuthHeaders();

    const response = await fetch(
      `${API_BASE_URL}/shipments/run-scheduled-task/`,
      {
        method: "POST",
        headers,
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Backend API Error:", response.status, errorText);

      return NextResponse.json(
        { error: "Failed to run scheduled task", details: errorText },
        { status: response.status }
      );
    }

    const data = await response.json();
    return NextResponse.json(data, { status: 201 });
  } catch (error) {
    console.error("Error running scheduled task:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
