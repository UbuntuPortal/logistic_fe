"use client";

import { useState, useEffect, useCallback } from "react";
import axios from "axios";
import { Building2, User, Mail, ListCollapse } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useServices, useCreateService } from "@/lib/api";

export interface VendorDetailsInfo {
  name: string;
  email: string;
  service_ids: string[];
}

interface VendorDetailsStepProps {
  data: VendorDetailsInfo;
  onDataChange: (data: VendorDetailsInfo) => void;
  onValidationChange: (isValid: boolean) => void;
}

export default function VendorDetailsStep({
  data,
  onDataChange,
  onValidationChange,
}: VendorDetailsStepProps) {
  const {
    data: services = [],
    isLoading: servicesLoading,
    error,
  } = useServices();

  const createServiceMutation = useCreateService();
  const [showAddService, setShowAddService] = useState(false);
  const [newServiceName, setNewServiceName] = useState("");

  const validateForm = useCallback(() => {
    const isValid =
      data.name.trim() !== "" &&
      data.email.trim() !== "" &&
      data.service_ids.length > 0;
    onValidationChange(isValid);
  }, [data.name, data.email, data.service_ids.length, onValidationChange]);

  useEffect(() => {
    validateForm();
  }, [validateForm]);

  useEffect(() => {
    if (error) {
      toast.error("Failed to fetch services. Please try again.");
    }
  }, [error]);

  const handleChange = (
    field: keyof VendorDetailsInfo,
    value: VendorDetailsInfo[keyof VendorDetailsInfo]
  ) => {
    onDataChange({ ...data, [field]: value });
  };

  const handleServiceChange = (value: string) => {
    if (value === "add-service") {
      setShowAddService(true);
      return;
    }
    if (!value) {
      handleChange("service_ids", []);
      return;
    }
    handleChange("service_ids", [value]);
  };

  const handleCreateService = () => {
    if (!newServiceName.trim()) return;

    createServiceMutation.mutate(
      { name: newServiceName },
      {
        onSuccess: newService => {
          handleChange(
            "service_ids",
            newService?.id ? [newService.id.toString()] : []
          );
          setShowAddService(false);
          setNewServiceName("");
          toast.success("Service created successfully.");
        },
        onError: (error: Error) => {
          console.error("Failed to add service:", error);
          const apiMessage = axios.isAxiosError<{ message?: string }>(error)
            ? error.response?.data?.message
            : undefined;
          toast.error(error?.message || apiMessage || "Failed to add service.");
        },
      }
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <Building2 className="h-5 w-5 text-primary" />
          <h2 className="text-xl font-semibold">Vendor Information</h2>
        </div>
        <p className="text-gray-600">
          Provide basic information about the vendor
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {/* Vendor Name */}
        <div className="space-y-2">
          <Label htmlFor="vendor-name" className="flex items-center gap-2">
            <User className="h-4 w-4" />
            Vendor Name *
          </Label>
          <Input
            id="vendor-name"
            type="text"
            placeholder="Enter vendor name"
            value={data.name}
            onChange={e => handleChange("name", e.target.value)}
            className="w-full"
          />
        </div>

        {/* Email Address */}
        <div className="space-y-2">
          <Label htmlFor="vendor-email" className="flex items-center gap-2">
            <Mail className="h-4 w-4" />
            Email Address *
          </Label>
          <Input
            id="vendor-email"
            type="email"
            placeholder="Enter email address"
            value={data.email}
            onChange={e => handleChange("email", e.target.value)}
            className="w-full"
          />
        </div>

        {/* Service Selection */}
        <div className="space-y-2 md:col-span-2">
          <Label htmlFor="vendor-service" className="flex items-center gap-2">
            <ListCollapse className="h-4 w-4" />
            Service *
          </Label>
          {servicesLoading ? (
            <div className="w-full rounded-lg border border-gray-300 bg-gray-50 px-4 py-3 text-sm text-gray-400">
              Loading services...
            </div>
          ) : (
            <Select
              value={data.service_ids?.[0] ?? ""}
              onValueChange={handleServiceChange}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select a service" />
              </SelectTrigger>
              <SelectContent>
                {services.map(service => (
                  <SelectItem
                    key={service.id}
                    value={service?.id?.toString() ?? ""}
                  >
                    {service.name}
                  </SelectItem>
                ))}
                <SelectItem value="add-service">+ Add a Service</SelectItem>
              </SelectContent>
            </Select>
          )}

          {/* Add Service Form */}
          {showAddService && (
            <div className="mt-4 space-y-3 rounded-lg border border-gray-200 bg-gray-50 p-4">
              <Label htmlFor="new-service">New Service Name</Label>
              <div className="flex gap-2">
                <Input
                  id="new-service"
                  type="text"
                  value={newServiceName}
                  onChange={e => setNewServiceName(e.target.value)}
                  placeholder="Enter service name"
                  className="flex-1"
                />
                <Button
                  type="button"
                  onClick={handleCreateService}
                  disabled={
                    createServiceMutation.isPending || !newServiceName.trim()
                  }
                  className="px-6"
                >
                  {createServiceMutation.isPending ? "Adding..." : "Add"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setShowAddService(false);
                    setNewServiceName("");
                  }}
                >
                  Cancel
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Validation Summary */}
      <div className="rounded-lg bg-blue-50 p-4">
        <h4 className="font-medium text-blue-900">Required Information</h4>
        <ul className="mt-2 space-y-1 text-sm text-blue-700">
          <li
            className={`flex items-center gap-2 ${data.name ? "line-through opacity-60" : ""}`}
          >
            <div
              className={`h-2 w-2 rounded-full ${data.name ? "bg-green-500" : "bg-blue-500"}`}
            />
            Vendor name
          </li>
          <li
            className={`flex items-center gap-2 ${data.email ? "line-through opacity-60" : ""}`}
          >
            <div
              className={`h-2 w-2 rounded-full ${data.email ? "bg-green-500" : "bg-blue-500"}`}
            />
            Email address
          </li>
          <li
            className={`flex items-center gap-2 ${data.service_ids.length > 0 ? "line-through opacity-60" : ""}`}
          >
            <div
              className={`h-2 w-2 rounded-full ${data.service_ids.length > 0 ? "bg-green-500" : "bg-blue-500"}`}
            />
            Service selection
          </li>
        </ul>
      </div>
    </div>
  );
}
