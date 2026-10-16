"use client";
import { useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useSession } from "next-auth/react";
import axios from "axios";
import {
  CalendarDays,
  Package,
  Truck,
  DollarSign,
  Clock,
  Shield,
  TrendingUp,
  MoveLeft,
  Loader,
} from "lucide-react";

import { useWorkflowData } from "@/hooks/useWorkflowData";
import type { FinanceStep, LogisticsStep } from "@/lib/api/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { WorkflowSteps } from "@/components/Dashboard/WorkflowSteps/WorkflowSteps";
import { toast } from "sonner";

// ======================
// 🔧 Utility Functions
// ======================

const getStatusColor = (status: string) =>
  ({
    DRAFT: "bg-gray-100 text-gray-800 hover:bg-gray-100",
    SUBMITTED: "bg-yellow-100 text-yellow-800 hover:bg-yellow-100",
    APPROVED: "bg-green-100 text-green-800 hover:bg-green-100",
  })[status] || "bg-gray-100 text-gray-800 hover:bg-gray-100";

const getModeColor = (mode: string) =>
  ({
    AIR: "bg-blue-100 text-blue-800 hover:bg-blue-100",
    SEA: "bg-cyan-100 text-cyan-800 hover:bg-cyan-100",
    LAND: "bg-green-100 text-green-800 hover:bg-green-100",
  })[mode] || "bg-gray-100 text-gray-800 hover:bg-gray-100";

const getTypeColor = (type: string) =>
  ({
    IMPORT: "bg-purple-100 text-purple-800 hover:bg-purple-100",
    EXPORT: "bg-orange-100 text-orange-800 hover:bg-orange-100",
  })[type] || "bg-gray-100 text-gray-800 hover:bg-gray-100";

const formatDate = (date: Date | string | null | undefined): string => {
  const parsed = new Date(date || "");
  if (isNaN(parsed.getTime())) return "Invalid date";

  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZoneName: "short",
  }).format(parsed);
};

const formatCurrency = (amount: string, currency: string): string => {
  const value = parseFloat(amount);
  return isNaN(value)
    ? "-"
    : new Intl.NumberFormat("en-US", {
        style: "currency",
        currency,
      }).format(value);
};

// ======================
// 📦 Component
// ======================

export default function Page() {
  const { id } = useParams() as { id: string };
  const { workflow, loading, error } = useWorkflowData(id);
  const searchParams = useSearchParams();
  const tab = searchParams?.get("tab") as "logistic" | "finance" | null;
  const openAdd = searchParams?.get("openAdd") === "true";
  const [invoiceLoading, setInvoiceLoading] = useState(false);

  const { data: session } = useSession();

  const downloadInvoice = async () => {
    if (!workflow || !session?.user?.accessToken) return;
    setInvoiceLoading(true);
    try {
      const token = session.user.accessToken;

      // Fetch Steps
      const [logisticRes, financeRes] = await Promise.all([
        axios.get(
          `${process.env.NEXT_PUBLIC_LOGISTICS_BACKEND_API_URL}/api/workflow/logistics-steps/`,
          {
            headers: { Authorization: `Bearer ${token}` },
            params: { workflow: workflow.id },
          }
        ),
        axios.get(
          `${process.env.NEXT_PUBLIC_LOGISTICS_BACKEND_API_URL}/api/workflow/finance-steps/`,
          {
            headers: { Authorization: `Bearer ${token}` },
            params: { workflow: workflow.id },
          }
        ),
      ]);

      const logSteps = (logisticRes.data as (LogisticsStep & { id: number })[])
        .filter(s => s.workflow === workflow.id)
        .sort((a, b) => a.id - b.id);
      const finSteps = (financeRes.data as (FinanceStep & { id: number })[])
        .filter(s => s.workflow === workflow.id)
        .sort((a, b) => a.id - b.id);

      // Pair steps
      const pairedSteps = logSteps.map((ls, index) => {
        const fs = finSteps[index];
        return {
          name: ls.theme_title,
          provider: ls.logistics_service_provider || "-",
          duration: ls.estimated_duration,
          category: fs?.finance_category || "-",
          amount: fs?.amount || 0,
          description: ls.description,
        };
      });

      const invoiceData = {
        invoiceNumber: workflow.id.substring(0, 8).toUpperCase(),
        user: { name: workflow?.bco_name || "Lambe Boluwatife" },
        workflow: {
          name: workflow.workflow_name,
          description: workflow.description,
          type: workflow.shipment_type,
          mode: workflow.shipment_mode,
          duration: workflow.shipment_duration,
          anticipatedAmount: workflow.anticipated_amount,
          currency: workflow.currency,
          status: workflow.status,
          createdAt: workflow.created_at,
        },
        steps: pairedSteps,
        total:
          pairedSteps.reduce(
            (acc, curr) => acc + (parseFloat(String(curr.amount)) || 0),
            0
          ) ||
          parseFloat(workflow.anticipated_amount) ||
          0,
      };

      // Import html2pdf dynamically
      const html2pdf = (await import("html2pdf.js")).default;
      const { invoiceHTML } = await import("@/lib/invoiceTemplate");

      // Create element from HTML string
      const element = document.createElement("div");
      element.innerHTML = invoiceHTML(invoiceData);

      // Options for PDF generation
      const opt = {
        margin: 0,
        filename: `invoice-${workflow.id.substring(0, 8)}.pdf`,
        image: { type: "jpeg" as const, quality: 0.98 },
        html2canvas: { scale: 2, useCORS: true },
        jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
      };

      // Generate PDF
      await html2pdf().set(opt).from(element).save();

      toast.success("Invoice downloaded successfully");
    } catch (err) {
      console.error(err);
      toast.error("Failed to download invoice. Please try again.");
    } finally {
      setInvoiceLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-white text-gray-600">
        <div className="flex flex-col items-center space-y-4">
          <Loader size={48} className="animate-spin text-blue-500" />
          <p className="text-sm font-medium">Loading workflow...</p>
        </div>
      </div>
    );
  }

  if (error)
    return (
      <p className="p-4 text-center text-red-500">
        Error: Please reload the page
      </p>
    );
  if (!workflow) return <p className="p-4 text-center">No workflow found</p>;

  return (
    <div className="container mx-auto max-w-6xl p-6">
      {/* 🔙 Back Button & Header */}
      <div className="mb-8">
        <Button variant="outline" className="mb-4">
          <Link href="/ff/workflow" className="flex items-center gap-2">
            <MoveLeft size={16} />
            Back
          </Link>
        </Button>

        <div className="mb-4 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              {workflow.workflow_name}
            </h1>
            <p className="mt-1 text-sm text-gray-600">
              Workflow ID: {workflow.id}
            </p>
          </div>
          <div className="flex flex-col gap-2">
            <Button
              variant="outline"
              className="bg-primary text-xs text-white"
              onClick={downloadInvoice}
              disabled={invoiceLoading}
            >
              {invoiceLoading ? (
                <>
                  <Loader size={16} className="mr-2 animate-spin" />
                  Generating...
                </>
              ) : (
                "Download Invoice"
              )}
            </Button>
          </div>
        </div>

        <p className="leading-relaxed text-gray-700">{workflow.description}</p>
      </div>

      {/* 🧱 Grid Layout */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left Section */}
        <div className="space-y-6 lg:col-span-2">
          {/* 🚚 Shipment Info */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Package className="h-5 w-5" />
                Shipment Information
              </CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <p className="text-sm font-medium text-gray-500">
                  Shipment Type
                </p>
                <Badge
                  className={getTypeColor(workflow.shipment_type)}
                  variant="secondary"
                >
                  {workflow.shipment_type}
                </Badge>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500">
                  Shipment Mode
                </p>
                <Badge
                  className={getModeColor(workflow.shipment_mode)}
                  variant="secondary"
                >
                  <Truck className="mr-1 h-3 w-3" />
                  {workflow.shipment_mode}
                </Badge>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500">Duration</p>
                <div className="flex items-center gap-1 text-gray-900">
                  <Clock className="h-4 w-4 text-gray-400" />
                  {workflow.shipment_duration}
                </div>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500">
                  Anticipated Amount
                </p>
                <div className="flex items-center gap-1 font-semibold text-gray-900">
                  <DollarSign className="h-4 w-4 text-gray-400" />
                  {formatCurrency(
                    workflow.anticipated_amount,
                    workflow.currency
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* 🕒 Timeline */}
          <Card className="h-[250px]">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CalendarDays className="h-5 w-5" />
                Timeline
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {[
                {
                  label: "Created",
                  color: "bg-blue-500",
                  date: workflow.created_at,
                },
                {
                  label: "Submitted",
                  color: "bg-yellow-500",
                  date: workflow.submitted_date,
                },
                {
                  label: "Last Updated",
                  color: "bg-green-500",
                  date: workflow.updated_at,
                },
              ].map(({ label, color, date }) => (
                <div key={label} className="flex items-start gap-4">
                  <div className={`mt-2 h-2 w-2 rounded-full ${color}`} />
                  <div>
                    <p className="font-medium">{label}</p>
                    <p className="text-sm text-gray-600">{formatDate(date)}</p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* 📊 Status Overview */}
          <Card>
            <CardHeader>
              <CardTitle>Status Overview</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Current Status</span>
                <Badge
                  className={getStatusColor(workflow.status)}
                  variant="secondary"
                >
                  {workflow.status}
                </Badge>
              </div>
              <Separator />
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Premium Support</span>
                  <div className="flex items-center gap-1">
                    {workflow.premium_support ? (
                      <>
                        <Shield className="h-4 w-4 text-green-500" />
                        <span className="text-sm text-green-600">Enabled</span>
                      </>
                    ) : (
                      <span className="text-sm text-gray-500">Disabled</span>
                    )}
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">
                    Finance Tracking
                  </span>
                  <div className="flex items-center gap-1">
                    {workflow.track_finance ? (
                      <>
                        <TrendingUp className="h-4 w-4 text-blue-500" />
                        <span className="text-sm text-blue-600">Active</span>
                      </>
                    ) : (
                      <span className="text-sm text-gray-500">Inactive</span>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* 📌 Workflow Steps */}
          <WorkflowSteps
            workflowId={workflow.id}
            initialActiveTab={tab ?? undefined}
            openAddOnMount={openAdd}
          />
        </div>
      </div>
    </div>
  );
}
