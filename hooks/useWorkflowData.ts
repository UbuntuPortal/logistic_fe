import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";

export type ShipmentRequest = {
  bco_name: string;
  id: string;
  anticipated_amount: string;
  created_at: Date;
  currency: string;
  description: string;
  premium_support: boolean;
  shipment_duration: string;
  shipment_mode: string;
  shipment_type: string;
  status: string;
  submitted_date: Date;
  track_finance: boolean;
  updated_at: Date;
  workflow_name: string;
};

export const useWorkflowData = (id: string) => {
  const { data: session } = useSession();
  const [workflow, setWorkflow] = useState<ShipmentRequest | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    const fetchWorkflow = async () => {
      if (!session?.user.accessToken) {
        setError("No access token found in session");
        return;
      }

      try {
        setLoading(true);
        setError(null);

        const res = await fetch(
          `${process.env.NEXT_PUBLIC_LOGISTICS_BACKEND_API_URL}/api/workflow/workflows/`,
          {
            method: "GET",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${session.user.accessToken}`,
            },
            signal: controller.signal,
          }
        );

        if (!res.ok) {
          const errorText = await res.text();
          throw new Error(`Fetch failed: ${res.status} - ${errorText}`);
        }

        const data = await res.json();
        console.log(data);

        // Replace this with actual logic to extract the right workflow by ID
        const matched = data.find((w: any) => w.id === id);
        if (matched) {
          setWorkflow(matched);
        } else {
          setError("Workflow not found");
        }
      } catch (err: any) {
        if (err.name !== "AbortError") {
          console.error(err);
          setError(err.message || "An error occurred");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchWorkflow();

    return () => controller.abort();
  }, [id, session?.user.accessToken]);

  return { workflow, loading, error };
};
