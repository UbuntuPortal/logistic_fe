"use client";

import { useParams, useRouter } from "next/navigation";
import axios from "axios";
import {
  ArrowLeft,
  Building2,
  Calendar,
  CreditCard,
  Edit,
  Mail,
  MapPin,
  Phone,
  Trash2,
  User,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { useVendors, useDeleteVendor } from "@/lib/api";

export default function VendorDetailPage() {
  const params = useParams();
  const router = useRouter();
  const vendorId = params.id as string;

  const { data: vendors = [], isLoading, error } = useVendors();
  const deleteVendorMutation = useDeleteVendor();

  const vendor = vendors.find(v => v.vendor_id === vendorId);

  if (isLoading) {
    return (
      <div className="container mx-auto max-w-6xl px-4 py-6">
        <div className="flex min-h-[400px] items-center justify-center">
          <div className="text-center">
            <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
            <p className="text-gray-600">Loading vendor details...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error || !vendor) {
    return (
      <div className="container mx-auto max-w-6xl px-4 py-6">
        <div className="flex min-h-[400px] items-center justify-center">
          <div className="text-center">
            <h2 className="text-xl font-semibold text-gray-900">
              Vendor Not Found
            </h2>
            <p className="text-gray-600">
              The vendor you&rsquo;re looking for doesn&rsquo;t exist.
            </p>
            <Button onClick={() => router.push("/ff/vendors")} className="mt-4">
              Back to Vendors
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const handleDeleteVendor = async () => {
    if (
      !confirm(
        "Are you sure you want to delete this vendor? This action cannot be undone."
      )
    )
      return;

    deleteVendorMutation.mutate(vendorId, {
      onSuccess: () => {
        toast.success("Vendor deleted successfully");
        router.push("/ff/vendors");
      },
      onError: (error: Error) => {
        const apiMessage = axios.isAxiosError<{ message?: string }>(error)
          ? error.response?.data?.message
          : undefined;
        console.error("Error deleting vendor:", error, apiMessage);
        toast.error("Failed to delete vendor", {
          description: apiMessage || "Please try again later",
        });
      },
    });
  };

  const getPaymentTimingBadge = (timing: string) => {
    switch (timing) {
      case "BEFORE":
        return "border-blue-200 bg-blue-50 text-blue-700";
      case "AFTER":
        return "border-green-200 bg-green-50 text-green-700";
      default:
        return "border-gray-200 bg-gray-50 text-gray-700";
    }
  };

  const getPaymentMethodBadge = (method: string) => {
    switch (method) {
      case "BANK":
        return "border-purple-200 bg-purple-50 text-purple-700";
      case "MOBILE_MONEY":
        return "border-orange-200 bg-orange-50 text-orange-700";
      case "BOTH":
        return "border-indigo-200 bg-indigo-50 text-indigo-700";
      default:
        return "border-gray-200 bg-gray-50 text-gray-700";
    }
  };

  return (
    <div className="container mx-auto max-w-6xl px-4 py-6">
      {/* Header */}
      <div className="mb-6 flex flex-col space-y-4 sm:flex-row sm:items-center sm:justify-between sm:space-y-0">
        <div className="flex items-center space-x-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => router.push("/ff/vendors")}
            className="flex items-center gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Vendors
          </Button>
          <div>
            <h1 className="text-2xl font-bold">{vendor.name}</h1>
            <p className="text-gray-600">
              Vendor ID: #{vendor?.vendor_id?.substring(0, 8)}
            </p>
          </div>
        </div>
        <div className="flex space-x-2">
          <Button
            variant="outline"
            onClick={() => router.push(`/ff/vendors/${vendorId}/edit`)}
          >
            <Edit className="mr-2 h-4 w-4" />
            Edit Vendor
          </Button>
          <Button
            variant="destructive"
            onClick={handleDeleteVendor}
            disabled={deleteVendorMutation.isPending}
          >
            <Trash2 className="mr-2 h-4 w-4" />
            {deleteVendorMutation.isPending ? "Deleting..." : "Delete"}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Main Info */}
        <div className="space-y-6 lg:col-span-2">
          {/* Basic Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5" />
                Basic Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label className="text-sm font-medium text-gray-500">
                    Vendor Name
                  </label>
                  <p className="text-lg font-semibold">{vendor.name}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">
                    Email Address
                  </label>
                  <div className="flex items-center gap-2">
                    <Mail className="h-4 w-4 text-gray-400" />
                    <p className="text-lg">{vendor.email}</p>
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">
                    Service
                  </label>
                  <p className="text-lg">
                    {(vendor?.services && vendor?.services[0]?.name) ||
                      "No service assigned"}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">
                    Date Created
                  </label>
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-gray-400" />
                    <p className="text-lg">{new Date().toLocaleDateString()}</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Payment Terms */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="h-5 w-5" />
                Payment Terms
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label className="text-sm font-medium text-gray-500">
                    Payment Timing
                  </label>
                  <div className="mt-1">
                    <Badge
                      className={getPaymentTimingBadge(
                        vendor?.payment_timing ?? ""
                      )}
                    >
                      {vendor.payment_timing === "BEFORE"
                        ? "Before Service"
                        : "After Service"}
                    </Badge>
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">
                    Payment Method
                  </label>
                  <div className="mt-1">
                    <Badge
                      className={getPaymentMethodBadge(
                        vendor?.payment_method ?? ""
                      )}
                    >
                      {vendor.payment_method === "BANK"
                        ? "Bank Transfer"
                        : vendor.payment_method === "MOBILE_MONEY"
                          ? "Mobile Money"
                          : "Both"}
                    </Badge>
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">
                    Days Due
                  </label>
                  <p className="text-lg font-semibold">
                    {vendor.days_due} days
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">
                    Percentage Due
                  </label>
                  <p className="text-lg font-semibold">
                    {vendor.percentage_due}%
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Banking Details */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building2 className="h-5 w-5" />
                Banking Details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label className="text-sm font-medium text-gray-500">
                    Country
                  </label>
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-gray-400" />
                    <p className="text-lg">
                      {vendor.country || "Not specified"}
                    </p>
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">
                    Bank Name
                  </label>
                  <p className="text-lg">
                    {vendor.bank_name || "Not specified"}
                  </p>
                </div>
                <div className="md:col-span-2">
                  <label className="text-sm font-medium text-gray-500">
                    Account Number
                  </label>
                  <p className="font-mono text-lg">
                    {vendor.account_number || "Not specified"}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Mobile Money (if available) */}
          {(vendor.mobile_network || vendor.mobile_code) && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Phone className="h-5 w-5" />
                  Mobile Money Details
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div>
                    <label className="text-sm font-medium text-gray-500">
                      Network
                    </label>
                    <p className="text-lg">
                      {vendor.mobile_network || "Not specified"}
                    </p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">
                      Mobile Money Code
                    </label>
                    <p className="font-mono text-lg">
                      {vendor.mobile_code || "Not specified"}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button
                variant="outline"
                className="w-full justify-start"
                onClick={() => router.push(`/ff/vendors/${vendorId}/edit`)}
              >
                <Edit className="mr-2 h-4 w-4" />
                Edit Vendor
              </Button>
              <Button
                variant="outline"
                className="w-full justify-start"
                onClick={() => window.open(`mailto:${vendor.email}`, "_blank")}
              >
                <Mail className="mr-2 h-4 w-4" />
                Send Email
              </Button>
            </CardContent>
          </Card>

          {/* Quick Stats */}
          <Card>
            <CardHeader>
              <CardTitle>Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Vendor ID:</span>
                <span className="font-mono">
                  #{vendor?.vendor_id?.substring(0, 8)}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Payment Terms:</span>
                <span className="font-medium">{vendor.days_due} days</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Commission:</span>
                <span className="font-medium">{vendor.percentage_due}%</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Created:</span>
                <span className="font-medium">
                  {new Date().toLocaleDateString()}
                </span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
