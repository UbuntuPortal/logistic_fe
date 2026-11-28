import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useSession } from "next-auth/react";

// Request data structure from API with proper enums
export interface RequestData {
  bco_email: string;
  bco_name: string;
  id: string;
  credential_invoice: string | null;
  packing_list: string | null;
  bill_of_landing: string | null;
  origin_port: string;
  destination_port: string;
  shipper: string;
  consignee: string;
  shipment_type: "import" | "export";
  shipment_mode:
    | "air freight"
    | "land freigt"
    | "sea freight ssl"
    | "sea freight lcl";
  shipment_date: string;
  commodity_name: string;
  package_type: string;
  package_weight_net: number;
  package_weight_gross: number;
  cargo_value: string;
  bl_number: string;
  container_numbers: string;
  shipping_line: string;
  vessel_name: string;
  service_type:
    | "sea_shipping"
    | "cargo_insurance"
    | "customs_clearance"
    | "trade_finance"
    | "warehousing"
    | "truck_shipping"
    | "railway_shipping"
    | "air_shipping"
    | "multimodal_solution";
  bco_type:
    | "importer"
    | "exporter"
    | "distributor"
    | "end_user"
    | "manufacturer"
    | "supplier";
  status: "pending" | "accepted" | "rejected" | "workflow";
  created_at: string;
}

const REQUESTS_QUERY_KEY = ["requests"] as const;

// Fetch requests from API
const fetchRequests = async (accessToken: string): Promise<RequestData[]> => {
  const response = await fetch(
    `${process.env.NEXT_PUBLIC_REQUEST_BACKEND_API_URL}/api/requests/`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
    }
  );

  if (!response.ok) {
    throw new Error(`Failed to fetch requests: ${response.statusText}`);
  }

  return response.json();
};

// Hook to get all requests
export const useRequests = () => {
  const { data: session } = useSession();
  const accessToken = session?.user?.accessToken;

  return useQuery({
    queryKey: REQUESTS_QUERY_KEY,
    queryFn: () => fetchRequests(accessToken!),
    enabled: !!accessToken,
    // staleTime: 30000, // 30 seconds
    gcTime: 300000, // 5 minutes
  });
};

// Hook to get recent requests (for dashboard)
export const useRecentRequests = (limit: number = 10) => {
  const requestsQuery = useRequests();

  const recentRequests =
    requestsQuery.data
      ?.sort(
        (a, b) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      )
      .slice(0, limit) || [];

  return {
    ...requestsQuery,
    data: recentRequests,
  };
};

// Fetch a single request by ID
const fetchRequestById = async (
  accessToken: string,
  id: string
): Promise<RequestData | null> => {
  const response = await fetch(
    `${process.env.NEXT_PUBLIC_REQUEST_BACKEND_API_URL}/api/requests/${id}/`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
    }
  );

  if (!response.ok) {
    if (response.status === 404) {
      return null;
    }
    throw new Error(`Failed to fetch request: ${response.statusText}`);
  }

  return response.json();
};

// Hook to get a single request by ID
export const useRequestById = (id: string) => {
  const { data: session } = useSession();
  const accessToken = session?.user?.accessToken;

  return useQuery({
    queryKey: ["request", id],
    queryFn: () => fetchRequestById(accessToken!, id),
    enabled: !!accessToken && !!id,
    staleTime: 30000, // 30 seconds
    gcTime: 300000, // 5 minutes
  });
};

// Hook to invalidate requests cache (for WebSocket triggers)
export const useInvalidateRequests = () => {
  const queryClient = useQueryClient();

  return () => {
    queryClient.invalidateQueries({ queryKey: REQUESTS_QUERY_KEY });
  };
};
