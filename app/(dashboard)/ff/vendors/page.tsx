"use client";

import { useState } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";
import {
  Edit,
  Eye,
  Filter,
  List,
  MoreHorizontal,
  Package,
  Plus,
  Search,
  Users,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { useDeleteVendor, useServices, useVendors } from "@/lib/api";

export default function VendorsListPage() {
  const router = useRouter();

  // Use TanStack Query hooks
  const { data: vendors = [], isLoading, error } = useVendors();
  const { data: services = [] } = useServices();
  const deleteVendorMutation = useDeleteVendor();

  const [searchQuery, setSearchQuery] = useState("");
  const [paymentTimingFilter, setPaymentTimingFilter] = useState<string>("all");
  const [paymentMethodFilter, setPaymentMethodFilter] = useState<string>("all");
  const [serviceFilter, setServiceFilter] = useState<string>("all");

  // Handle error from useVendors
  if (error) {
    toast.error("Failed to load vendors", {
      description: "Please try again later",
    });
  }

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

  const filteredVendors = vendors.filter(vendor => {
    const matchesSearch =
      vendor.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      vendor?.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      vendor?.vendor_id?.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesPaymentTiming =
      paymentTimingFilter === "all" ||
      vendor.payment_timing === paymentTimingFilter;
    const matchesPaymentMethod =
      paymentMethodFilter === "all" ||
      vendor.payment_method === paymentMethodFilter;
    const matchesService =
      serviceFilter === "all" || vendor.service_ids?.includes(serviceFilter);

    return (
      matchesSearch &&
      matchesPaymentTiming &&
      matchesPaymentMethod &&
      matchesService
    );
  });

  const handleDeleteVendor = async (id: string) => {
    if (!confirm("Are you sure you want to delete this vendor?")) return;

    deleteVendorMutation.mutate(id, {
      onSuccess: () => {
        toast.success("Vendor deleted successfully");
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

  if (isLoading) {
    return (
      <div className="container mx-auto max-w-7xl px-4 py-6">
        <div className="flex min-h-[400px] items-center justify-center">
          <div className="text-center">
            <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
            <p className="text-gray-600">Loading vendors...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-6">
      {/* Header */}
      <div className="mb-6 flex flex-col space-y-4 sm:flex-row sm:items-center sm:justify-between sm:space-y-0">
        <div>
          <h1 className="text-2xl font-bold">Vendors</h1>
          <p className="text-gray-600">
            Manage and track all your vendor partnerships
          </p>
        </div>
        <div className="flex space-x-2">
          <Button onClick={() => router.push("/ff/vendors/create")}>
            <Plus className="mr-2 h-4 w-4" />
            Add Vendor
          </Button>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="flex items-center justify-between p-6">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Vendors</p>
              <p className="text-2xl font-bold">{vendors.length}</p>
            </div>
            <Users className="h-8 w-8 text-blue-600" />
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center justify-between p-6">
            <div>
              <p className="text-sm font-medium text-gray-600">
                Before Service
              </p>
              <p className="text-2xl font-bold">
                {vendors.filter(v => v.payment_timing === "BEFORE").length}
              </p>
            </div>
            <Package className="h-8 w-8 text-blue-600" />
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center justify-between p-6">
            <div>
              <p className="text-sm font-medium text-gray-600">After Service</p>
              <p className="text-2xl font-bold">
                {vendors.filter(v => v.payment_timing === "AFTER").length}
              </p>
            </div>
            <Package className="h-8 w-8 text-green-600" />
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center justify-between p-6">
            <div>
              <p className="text-sm font-medium text-gray-600">Services</p>
              <p className="text-2xl font-bold">{services.length}</p>
            </div>
            <List className="h-8 w-8 text-purple-600" />
          </CardContent>
        </Card>
      </div>

      {/* Filters and Search */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Filter className="h-5 w-5" />
            <span>Filters</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <Input
                placeholder="Search vendors by name, email, or ID..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select
              value={paymentTimingFilter}
              onValueChange={setPaymentTimingFilter}
            >
              <SelectTrigger>
                <SelectValue placeholder="All Payment Timing" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Payment Timing</SelectItem>
                <SelectItem value="BEFORE">Before Service</SelectItem>
                <SelectItem value="AFTER">After Service</SelectItem>
              </SelectContent>
            </Select>
            <Select
              value={paymentMethodFilter}
              onValueChange={setPaymentMethodFilter}
            >
              <SelectTrigger>
                <SelectValue placeholder="All Payment Methods" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Payment Methods</SelectItem>
                <SelectItem value="BANK">Bank Transfer</SelectItem>
                <SelectItem value="MOBILE_MONEY">Mobile Money</SelectItem>
                <SelectItem value="BOTH">Both</SelectItem>
              </SelectContent>
            </Select>
            <Select value={serviceFilter} onValueChange={setServiceFilter}>
              <SelectTrigger>
                <SelectValue placeholder="All Services" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Services</SelectItem>
                {services.map(service => (
                  <SelectItem
                    key={service.id}
                    value={service.id?.toString() ?? "all"}
                  >
                    {service.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Vendors Table */}
      <Card>
        <CardHeader>
          <CardTitle>Vendors ({filteredVendors.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {filteredVendors.length === 0 ? (
            <div className="py-8 text-center">
              <Users className="mx-auto mb-4 h-12 w-12 text-gray-400" />
              <p className="text-lg font-medium text-gray-900">
                No vendors found
              </p>
              <p className="text-gray-600">
                {searchQuery ||
                paymentTimingFilter !== "all" ||
                paymentMethodFilter !== "all" ||
                serviceFilter !== "all"
                  ? "Try adjusting your filters"
                  : "Create your first vendor to get started"}
              </p>
              {!searchQuery &&
                paymentTimingFilter === "all" &&
                paymentMethodFilter === "all" &&
                serviceFilter === "all" && (
                  <Button
                    className="mt-4"
                    onClick={() => router.push("/ff/vendors/create")}
                  >
                    <Plus className="mr-2 h-4 w-4" />
                    Add Vendor
                  </Button>
                )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Vendor ID</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Service</TableHead>
                    <TableHead>Payment Timing</TableHead>
                    <TableHead>Payment Method</TableHead>
                    <TableHead>Days Due</TableHead>
                    <TableHead>Percentage Due</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredVendors.map(vendor => (
                    <TableRow key={vendor.vendor_id}>
                      <TableCell className="font-mono font-medium">
                        #{vendor.vendor_id?.substring(0, 8)}
                      </TableCell>
                      <TableCell className="font-medium">
                        {vendor.name}
                      </TableCell>
                      <TableCell>{vendor.email}</TableCell>
                      <TableCell>
                        {vendor.services && vendor.services.length > 0
                          ? vendor?.services[0]?.name
                          : "No service"}
                      </TableCell>
                      <TableCell>
                        <Badge
                          className={getPaymentTimingBadge(
                            vendor?.payment_timing ?? ""
                          )}
                        >
                          {vendor.payment_timing === "BEFORE"
                            ? "Before Service"
                            : "After Service"}
                        </Badge>
                      </TableCell>
                      <TableCell>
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
                      </TableCell>
                      <TableCell>{vendor.days_due} days</TableCell>
                      <TableCell>{vendor.percentage_due}%</TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="h-8 w-8 p-0">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem
                              onClick={() =>
                                router.push(`/ff/vendors/${vendor.vendor_id}`)
                              }
                            >
                              <Eye className="mr-2 h-4 w-4" />
                              View Details
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() =>
                                router.push(
                                  `/ff/vendors/${vendor.vendor_id}/edit`
                                )
                              }
                            >
                              <Edit className="mr-2 h-4 w-4" />
                              Edit
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              onClick={() =>
                                handleDeleteVendor(vendor?.vendor_id ?? "")
                              }
                              className="text-red-600"
                            >
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
