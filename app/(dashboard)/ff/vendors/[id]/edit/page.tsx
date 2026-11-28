"use client";

import { useState, useEffect } from "react";
import axios from "axios";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useVendors, useUpdateVendor } from "@/lib/api";

// Import step components
import VendorDetailsStep, {
  VendorDetailsInfo,
} from "@/components/ff/vendors/create/steps/VendorDetailsStep";
import PaymentInfoStep, {
  PaymentInfo,
} from "@/components/ff/vendors/create/steps/PaymentInfoStep";

export default function EditVendorPage() {
  const params = useParams();
  const router = useRouter();
  const vendorId = params.id as string;

  const { data: vendors = [], isLoading, error } = useVendors();

  console.log("Vendors data:", vendors);

  const updateVendorMutation = useUpdateVendor();

  const vendor = vendors.find(v => v.vendor_id === vendorId);

  const [vendorDetails, setVendorDetails] = useState<VendorDetailsInfo>({
    name: "",
    email: "",
    service_ids: [],
  });

  const [paymentInfo, setPaymentInfo] = useState<PaymentInfo>({
    payment_timing: "BEFORE",
    days_due: "",
    percentage_due: "",
    payment_method: "BOTH",
    country: "",
    bank_name: "",
    account_number: "",
    mobile_network: "",
    mobile_code: "",
  });

  const [vendorDetailsValid, setVendorDetailsValid] = useState(false);
  const [paymentInfoValid, setPaymentInfoValid] = useState(false);

  // Load vendor data when available
  useEffect(() => {
    if (vendor) {
      setVendorDetails({
        name: vendor.name,
        email: vendor?.email ?? "",
        service_ids:
          vendor?.services
            ?.map(service => service?.id)
            .filter(id => id !== undefined) ?? [],
      });

      setPaymentInfo({
        payment_timing: vendor?.payment_timing ?? "BEFORE",
        days_due: vendor?.days_due?.toString() ?? "",
        percentage_due: vendor.percentage_due ?? "",
        payment_method: vendor.payment_method,
        country: vendor.country || "",
        bank_name: vendor.bank_name || "",
        account_number: vendor.account_number || "",
        mobile_network: vendor.mobile_network || "",
        mobile_code: vendor.mobile_code || "",
      });
    }
  }, [vendor]);

  if (isLoading) {
    return (
      <div className="container mx-auto max-w-4xl px-4 py-6">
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
      <div className="container mx-auto max-w-4xl px-4 py-6">
        <div className="flex min-h-[400px] items-center justify-center">
          <div className="text-center">
            <h2 className="text-xl font-semibold text-gray-900">
              Vendor Not Found
            </h2>
            <p className="text-gray-600">
              The vendor you&apos;re looking for doesn&apos;t exist.
            </p>
            <Button onClick={() => router.push("/ff/vendors")} className="mt-4">
              Back to Vendors
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const handleSubmit = async () => {
    if (!vendorDetailsValid || !paymentInfoValid) {
      toast.error("Please fill in all required fields");
      return;
    }

    const vendorData = {
      // Vendor Details
      name: vendorDetails.name,
      email: vendorDetails.email,
      service_ids: vendorDetails.service_ids.map(id => id),

      // Payment Info
      payment_timing: paymentInfo.payment_timing,
      days_due:
        paymentInfo.days_due === ""
          ? undefined
          : parseInt(paymentInfo.days_due, 10),
      percentage_due: paymentInfo.percentage_due,
      payment_method: paymentInfo.payment_method,
      country: paymentInfo.country,
      bank_name: paymentInfo.bank_name,
      account_number: paymentInfo.account_number,
      mobile_network: paymentInfo.mobile_network || undefined,
      mobile_code: paymentInfo.mobile_code || undefined,
    };

    updateVendorMutation.mutate(
      { vendorId, data: vendorData },
      {
        onSuccess: () => {
          toast.success("Vendor updated successfully!");
          router.push(`/ff/vendors/${vendorId}`);
        },
        onError: (error: Error) => {
          const apiMessage = axios.isAxiosError<{ message?: string }>(error)
            ? error.response?.data?.message
            : undefined;
          console.error("Error updating vendor:", error, apiMessage);
          toast.error("Failed to update vendor", {
            description: apiMessage || "Please try again later",
          });
        },
      }
    );
  };

  const isFormValid = vendorDetailsValid && paymentInfoValid;

  return (
    <div className="container mx-auto max-w-4xl px-4 py-6">
      {/* Header */}
      <div className="mb-6 flex flex-col space-y-4 sm:flex-row sm:items-center sm:justify-between sm:space-y-0">
        <div className="flex items-center space-x-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => router.push(`/ff/vendors/${vendorId}`)}
            className="flex items-center gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Vendor
          </Button>
          <div>
            <h1 className="text-2xl font-bold">Edit Vendor</h1>
            <p className="text-gray-600">
              Update vendor information and payment details
            </p>
          </div>
        </div>
        <Button
          onClick={handleSubmit}
          disabled={!isFormValid || updateVendorMutation.isPending}
          className="flex items-center gap-2"
        >
          <Save className="h-4 w-4" />
          {updateVendorMutation.isPending ? "Saving..." : "Save Changes"}
        </Button>
      </div>

      <div className="space-y-6">
        {/* Vendor Details */}
        <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
          <div className="p-4 lg:p-6">
            <VendorDetailsStep
              data={vendorDetails}
              onDataChange={setVendorDetails}
              onValidationChange={setVendorDetailsValid}
            />
          </div>
        </div>

        {/* Payment Information */}
        <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
          <div className="p-4 lg:p-6">
            <PaymentInfoStep
              data={paymentInfo}
              onDataChange={setPaymentInfo}
              onValidationChange={setPaymentInfoValid}
            />
          </div>
        </div>

        {/* Save Button */}
        <div className="flex justify-end">
          <Button
            onClick={handleSubmit}
            disabled={!isFormValid || updateVendorMutation.isPending}
            className="flex items-center gap-2 px-8"
          >
            <Save className="h-4 w-4" />
            {updateVendorMutation.isPending ? "Saving..." : "Save Changes"}
          </Button>
        </div>
      </div>
    </div>
  );
}
