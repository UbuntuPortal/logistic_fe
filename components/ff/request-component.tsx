"use client";
import React, { useState, useMemo } from "react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Search, Filter } from "lucide-react";
import { RequestCard } from "@/components/ff/request-card";
import { RequestTable } from "@/components/ff/request-table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../ui/tabs";
import { useRouter, useSearchParams } from "next/navigation";
import { useRequests } from "@/hooks/useRequests";
import type { RequestData as APIRequestData } from "@/hooks/useRequests";
import { RequestDetailsModal } from "@/components/notifications/RequestDetailsModal";

// Legacy interface for backward compatibility with existing components
export interface RequestData {
  id: string; // Changed to string to match API
  dateSent: string;
  originPort: string;
  destinationPort: string;
  requester: string;
  commodity: string;
  shipmentType: string;
  mode: string;
  status: "submitted" | "accepted" | "rejected"; // Match API enum
  priority?: "low" | "medium" | "high";
  value?: string;
}

// Transform API data to component format
const transformAPIDataToLegacyFormat = (
  apiData: APIRequestData
): RequestData => ({
  id: apiData.id,
  dateSent: apiData.created_at,
  originPort: apiData.origin_port,
  destinationPort: apiData.destination_port,
  requester: apiData.shipper,
  commodity: apiData.commodity_name,
  shipmentType: apiData.shipment_type,
  mode: apiData.shipment_mode,
  status: apiData.status,
  priority:
    apiData.service_type === "air_shipping"
      ? "high"
      : apiData.service_type === "sea_shipping"
        ? "medium"
        : "low",
  value: apiData.cargo_value
    ? `$${parseFloat(apiData.cargo_value).toLocaleString()}`
    : undefined,
});

const sampleRequests: RequestData[] = [
  {
    id: 1,
    dateSent: "2024-01-15",
    originPort: "Port of Los Angeles, CA",
    destinationPort: "Port of Shanghai, China",
    requester: "Global Trade Corp",
    commodity: "Electronics & Components",
    shipmentType: "Import",
    mode: "Ocean Freight",
    status: "pending",
    priority: "high",
    value: "$125,000",
  },
  {
    id: 2,
    dateSent: "2024-01-14",
    originPort: "Hamburg, Germany",
    destinationPort: "Lagos, Nigeria",
    requester: "African Imports Ltd",
    commodity: "Machinery & Equipment",
    shipmentType: "Export",
    mode: "Land Freight",
    status: "approved",
    priority: "medium",
    value: "$89,500",
  },
  {
    id: 3,
    dateSent: "2024-01-13",
    originPort: "JFK Airport, NY",
    destinationPort: "Heathrow Airport, UK",
    requester: "Express Logistics",
    commodity: "Pharmaceuticals",
    shipmentType: "Import",
    mode: "Air Freight",
    status: "in-progress",
    priority: "high",
    value: "$45,200",
  },
  {
    id: 4,
    dateSent: "2024-01-12",
    originPort: "Port of Rotterdam, Netherlands",
    destinationPort: "Port of Mumbai, India",
    requester: "Spice Trading Co",
    commodity: "Food & Beverages",
    shipmentType: "Export",
    mode: "Ocean Freight",
    status: "rejected",
    priority: "low",
    value: "$32,800",
  },
  {
    id: 5,
    dateSent: "2024-06-12",
    originPort: "Port of Badagry, Nigeria",
    destinationPort: "Port of Mumbai, India",
    requester: "Greater Trading Co",
    commodity: "Raw Materials & Chemicals",
    shipmentType: "Import",
    mode: "Sea Freight SSL",
    status: "rejected",
    priority: "low",
    value: "$32,800",
  },
  {
    id: 6,
    dateSent: "2024-07-12",
    originPort: "Port of Ikoyi, Nigeria",
    destinationPort: "Port of Mumbai, India",
    requester: "IfeAde Trans Corp",
    commodity: "Computer Accessories",
    shipmentType: "Export",
    mode: "Sea Freight LCL",
    status: "rejected",
    priority: "low",
    value: "$32,800",
  },
];

interface RequestProps {
  requests?: RequestData[];
}

export default function Request() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // Fetch real data from API
  const { data: apiRequests = [], isLoading, error } = useRequests();

  // Transform API data to legacy format for existing components
  const requests = useMemo(
    () => apiRequests.map(transformAPIDataToLegacyFormat),
    [apiRequests]
  );

  // State for filters and search
  const [searchQuery, setSearchQuery] = useState("");
  const [modeFilter, setModeFilter] = useState<string>("all");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [activeTab, setActiveTab] = useState("requests");

  // Modal state for request details
  const [selectedRequest, setSelectedRequest] = useState<APIRequestData | null>(
    null
  );
  const [modalOpen, setModalOpen] = useState(false);

  // Handle URL parameters for direct access
  const requestId =
    searchParams.get("request_id") || searchParams.get("notification_id");

  // Auto-open modal if request_id in URL
  React.useEffect(() => {
    if (requestId && apiRequests.length > 0) {
      const request = apiRequests.find(r => r.id === requestId);
      if (request) {
        setSelectedRequest(request);
        setModalOpen(true);
      }
    }
  }, [requestId, apiRequests]);

  // Filter requests based on active tab and search criteria
  const filteredRequests = useMemo(() => {
    let filtered = requests;

    // Filter by tab
    if (activeTab === "acceptedRequest") {
      filtered = filtered.filter(request => request.status === "accepted");
    } else {
      // "requests" tab shows submitted and accepted
      filtered = filtered.filter(
        request =>
          request.status === "submitted" || request.status === "accepted"
      );
    }

    // Apply search and filter criteria
    return filtered.filter(request => {
      const matchesSearch =
        request.requester.toLowerCase().includes(searchQuery.toLowerCase()) ||
        request.commodity.toLowerCase().includes(searchQuery.toLowerCase()) ||
        request.originPort.toLowerCase().includes(searchQuery.toLowerCase()) ||
        request.destinationPort
          .toLowerCase()
          .includes(searchQuery.toLowerCase());

      const matchesMode = modeFilter === "all" || request.mode === modeFilter;
      const matchesType =
        typeFilter === "all" || request.shipmentType === typeFilter;

      return matchesSearch && matchesMode && matchesType;
    });
  }, [requests, activeTab, searchQuery, modeFilter, typeFilter]);

  const handleView = (id: string) => {
    console.log("Viewing request:", id);
    router.push(`/ff/request/${id}`);
  };

  const handleQuickView = (id: string) => {
    const apiRequest = apiRequests.find(r => r.id === id);
    if (apiRequest) {
      setSelectedRequest(apiRequest);
      setModalOpen(true);
    }
  };

  const handleAccept = (id: string) => {
    console.log("Accepting request:", id);
    // TODO: Add API call to accept request
    // This would trigger cache invalidation and UI update
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setSelectedRequest(null);
    // Remove URL parameter when closing modal
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.delete("request_id");
      url.searchParams.delete("notification_id");
      router.replace(url.pathname);
    }
  };

  const handleViewFullDetails = (requestId: string) => {
    setModalOpen(false);
    router.push(`/ff/request/${requestId}`);
  };

  const handleAssign = (id: string) => {
    console.log("Assigning request:", id);
    // TODO: Add API call to assign request
  };

  const handleDelete = (id: string) => {
    console.log("Deleting request:", id);
    // TODO: Add API call to delete request
  };

  return (
    <div className="mx-auto max-w-7xl p-6">
      {/* Header */}
      <div className="mb-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              RFQs (Request for Quotes)
            </h1>
            <p className="mt-1 text-gray-600">
              Manage all your shipment requests and quotations
            </p>
          </div>
          {/* <MultiStepDialog /> */}
        </div>

        {/* Filters */}
        <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="relative max-w-md flex-1 bg-white">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 transform text-gray-400" />
            <Input
              placeholder="Search requests..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>

          <div className="flex gap-2">
            <Select value={modeFilter} onValueChange={setModeFilter}>
              <SelectTrigger className="w-32">
                <Filter className="mr-2 h-4 w-4" />
                <SelectValue placeholder="Mode" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Mode</SelectItem>
                <SelectItem value="Ocean Freight">Ocean Freight</SelectItem>
                <SelectItem value="Air Freight">Air Freight</SelectItem>
                <SelectItem value="Land Freight">Land Freight</SelectItem>
                <SelectItem value="Sea Freight SSL">Sea Freight SSL</SelectItem>
                <SelectItem value="Sea Freight LCL">Sea Freight LCL</SelectItem>
              </SelectContent>
            </Select>

            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-36">
                <SelectValue placeholder="Shipment Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Shipment Type</SelectItem>
                <SelectItem value="Import">Import</SelectItem>
                <SelectItem value="Export">Export</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {/* Results count */}
      <div className="mb-4">
        <p className="text-sm text-gray-600">
          Showing {filteredRequests.length} of {requests.length} requests
        </p>
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="py-12 text-center">
          <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-2 border-gray-300 border-t-blue-600"></div>
          <p className="text-gray-600">Loading requests...</p>
        </div>
      )}

      {/* Error State */}
      {error && !isLoading && (
        <div className="py-12 text-center text-red-500">
          <p className="text-lg font-semibold">Failed to load requests</p>
          <p className="text-sm">Please try refreshing the page</p>
        </div>
      )}

      {/* Content */}
      {!isLoading && !error && (
        <Tabs value={activeTab} onValueChange={setActiveTab} className="">
          <TabsList>
            <TabsTrigger value="requests">
              Clients RFQs (
              {
                requests.filter(
                  r => r.status === "submitted" || r.status === "accepted"
                ).length
              }
              )
            </TabsTrigger>
            <TabsTrigger value="acceptedRequest">
              Accepted RFQs (
              {requests.filter(r => r.status === "accepted").length})
            </TabsTrigger>
          </TabsList>
          <TabsContent value="requests">
            {/* Mobile Cards */}
            <div className="block space-y-4 lg:hidden">
              {filteredRequests.map(request => (
                <RequestCard
                  key={request.id}
                  request={request}
                  onView={handleView}
                  onAccept={handleAccept}
                />
              ))}
              {filteredRequests.length === 0 && (
                <div className="py-12 text-center text-gray-500">
                  <p>No requests match your current filters</p>
                </div>
              )}
            </div>

            {/* Desktop Table */}
            <div className="hidden lg:block">
              <RequestTable
                requests={filteredRequests}
                onView={handleView}
                onAccept={handleAccept}
              />
            </div>
          </TabsContent>
          {/* <TabsContent value="myRequest"> */}
          {/* Mobile Cards */}
          {/* <div className="block lg:hidden space-y-4">
            {filteredRequests.map((request) => (
              <RequestCard
                key={request.id}
                request={request}
                onView={handleView}
                onEdit={handleEdit}
                onDelete={handleDelete}
                onAssign={handleAssign}
              />
            ))}
            {filteredRequests.length === 0 && (
              <div className="text-center py-12 text-gray-500">
                <p>No requests match your current filters</p>
              </div>
            )}
          </div> */}

          {/* Desktop Table */}
          {/* <div className="hidden lg:block">
            <RequestTable
              requests={filteredRequests}
              onView={handleView}
              onEdit={handleEdit}
              onDelete={handleDelete}
              onAssign={handleAssign}
            />
          </div> */}
          {/* </TabsContent> */}
          <TabsContent value="acceptedRequest">
            {/* Mobile Cards */}
            <div className="block space-y-4 lg:hidden">
              {filteredRequests.map(request => (
                <RequestCard
                  key={request.id}
                  request={request}
                  onView={handleView}
                  onAssign={handleAssign}
                />
              ))}
              {filteredRequests.length === 0 && (
                <div className="py-12 text-center text-gray-500">
                  <p>No requests match your current filters</p>
                </div>
              )}
            </div>

            {/* Desktop Table */}
            <div className="hidden lg:block">
              <RequestTable
                requests={filteredRequests}
                onView={handleView}
                onAssign={handleAssign}
              />
            </div>
          </TabsContent>
        </Tabs>
      )}

      {/* Request Details Modal */}
      <RequestDetailsModal
        request={selectedRequest}
        isOpen={modalOpen}
        onClose={handleCloseModal}
        onViewFullDetails={handleViewFullDetails}
      />
    </div>
  );
}
