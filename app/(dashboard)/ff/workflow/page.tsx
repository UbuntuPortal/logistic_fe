"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { Edit, Eye, Loader, Trash } from "lucide-react";

import { Card } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import CreateWorkflowButton from "@/components/workflow-steps/create-workflow-button";
import { Button } from "@/components/ui/button";

interface ShipmentRequest {
  id: string;
  anticipated_amount: string;
  created_at: Date;
  currency: string;
  description: string;
  premium_support: boolean;
  shipment_duration: string;
  shipment_mode: "AIR" | "SEA" | "LAND";
  shipment_type: "IMPORT" | "EXPORT";
  status: "DRAFT" | "SUBMITTED" | "APPROVED";
  submitted_date: Date;
  track_finance: boolean;
  updated_at: Date;
  workflow_name: string;
}

type ErrorLike = { name?: string; message?: string };

const asErrorLike = (error: unknown): ErrorLike =>
  typeof error === "object" && error !== null ? (error as ErrorLike) : {};

export default function WorkflowUI() {
  const { data: session } = useSession();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [workflows, setWorkflows] = useState<ShipmentRequest[]>([]);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchWorkflows() {
      const token = session?.user?.accessToken;

      if (!token) {
        setError("No access token found in session");
        setLoading(false);
        return;
      }

      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_LOGISTICS_BACKEND_API_URL}/api/workflow/workflows/`,
          {
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            signal: controller.signal,
          }
        );

        if (!res.ok) {
          const message = await res.text();
          throw new Error(`Error ${res.status}: ${message}`);
        }

        const data = await res.json();
        setWorkflows(data);
      } catch (err) {
        const error = asErrorLike(err);
        if (error.name !== "AbortError") {
          setError(error.message || "Something went wrong.");
        }
      } finally {
        setLoading(false);
      }
    }

    fetchWorkflows();
    return () => controller.abort();
  }, [session?.user?.accessToken]);

  async function handleWorkflowDelete(id: string) {
    const token = session?.user?.accessToken;

    if (!token) {
      setError("No access token found in session");
      return;
    }

    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_LOGISTICS_BACKEND_API_URL}/api/workflow/workflows/${id}/`,
        {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!res.ok) {
        const message = await res.text();
        throw new Error(`Error ${res.status}: ${message}`);
      }

      setWorkflows(prev => prev.filter(workflow => workflow.id !== id));
    } catch (err) {
      const error = asErrorLike(err);
      setError(error.message || "Something went wrong.");
    }
  }

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-white text-gray-600">
        <div className="flex flex-col items-center space-y-4">
          <Loader size={48} className="animate-spin text-primary" />
          <p className="text-sm font-medium">Loading workflow data...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-screen items-center justify-center text-red-500">
        <p>{error}</p>
      </div>
    );
  }

  return (
    <div className="h-screen bg-gray-50 px-4 py-6 md:px-8">
      <div className="mx-auto max-w-7xl">
        <Tabs defaultValue="workflows" className="w-full">
          <div className="mb-6 flex flex-col justify-between gap-3 md:flex-row md:items-center">
            <TabsList className="w-auto space-x-6 border-b bg-transparent p-0">
              {["workflows", "draft", "archive"].map(tab => (
                <TabsTrigger
                  key={tab}
                  value={tab}
                  className="h-auto rounded-none bg-transparent px-0 py-2 font-medium data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:text-primary"
                >
                  {tab.charAt(0).toUpperCase() + tab.slice(1)}
                </TabsTrigger>
              ))}
            </TabsList>
            <CreateWorkflowButton />
          </div>

          <TabsContent value="workflows" className="h-[calc(100vh-200px)]">
            <div className="grid h-full grid-cols-1 gap-6 lg:grid-cols-3">
              {/* My Workflows */}
              <Card className="col-span-2 flex h-full flex-col overflow-y-auto rounded-lg border-0 bg-white p-6 shadow-sm">
                <h2 className="mb-6 text-center text-xl font-medium text-gray-700">
                  My Workflows
                </h2>
                <div className="flex-1 space-y-4 overflow-y-auto">
                  {workflows.map(workflow => (
                    <div
                      key={workflow.id}
                      className="flex items-center justify-between border-b pb-3"
                    >
                      <span className="font-medium text-primary">
                        {workflow.workflow_name}
                      </span>
                      <span className="rounded bg-blue-50 px-2 py-1 text-xs text-primary">
                        {workflow.shipment_type}
                      </span>
                    </div>
                  ))}
                </div>
              </Card>

              {/* Sidebar Cards */}
              <Card className="col-span-1 h-full overflow-y-auto rounded-lg border border-blue-400 bg-white shadow-sm">
                {workflows.map(workflow => (
                  <div
                    key={workflow.id}
                    className="block border-b hover:bg-gray-50"
                  >
                    <div className="flex items-center justify-between border-b p-4">
                      <span className="font-medium">
                        {workflow.shipment_type}
                      </span>
                      <span className="rounded bg-blue-50 px-2 py-1 text-xs text-primary">
                        SPECIFIED WORKFLOW
                      </span>
                    </div>
                    <div className="flex items-center justify-between p-4">
                      <div className="">
                        <div className="mb-1 font-medium">
                          {workflow.workflow_name}
                        </div>
                        <div className="mb-4 text-xs text-gray-500">
                          Specified workflow type
                        </div>
                        <div className="flex flex-wrap gap-2">
                          <span className="rounded bg-amber-100 px-3 py-1 text-sm text-amber-800">
                            {workflow.status}
                          </span>
                          <span className="rounded bg-blue-100 px-3 py-1 text-sm text-blue-800">
                            {workflow.shipment_mode}
                          </span>
                        </div>
                      </div>
                      <div className="flex flex-col items-center gap-2">
                        <Button
                          size="icon"
                          onClick={() => handleWorkflowDelete(workflow.id)}
                        >
                          <Trash className="h-4 w-4" />
                          {/* Delete */}
                        </Button>
                        <Button size="icon">
                          <Edit className="h-4 w-4" />
                          {/* Edit */}
                        </Button>
                        <Button size="icon">
                          <Link href={`/ff/workflow/${workflow.id}`}>
                            <Eye className="h-4 w-4" />
                          </Link>
                          {/* View */}
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="draft">
            <div className="p-4 text-center text-gray-500">
              No draft workflows available.
            </div>
          </TabsContent>

          <TabsContent value="archive">
            <div className="p-4 text-center text-gray-500">
              No archived workflows available.
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
