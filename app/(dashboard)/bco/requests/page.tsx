"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Filter, Plus, Search } from "lucide-react";
import { RequestCard } from "@/components/ff/request-card";
import { RequestTable } from "@/components/ff/request-table";
import { useRouter } from "next/navigation";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

// Enhanced sample data with more realistic information
export interface RequestData {
  id: number;
  dateSent: string;
  originPort: string;
  destinationPort: string;
  requester: string;
  commodity: string;
  shipmentType: string;
  mode: string;
  status?: "pending" | "approved" | "rejected" | "in-progress";
  priority?: "low" | "medium" | "high";
  value?: string;
}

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

export default function Request() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [modeFilter, setModeFilter] = useState<string>("all");
  const [typeFilter, setTypeFilter] = useState<string>("all");

  // Filter requests based on search and filters
  const filteredRequests = sampleRequests.filter(request => {
    const matchesSearch =
      request.requester.toLowerCase().includes(searchQuery.toLowerCase()) ||
      request.originPort.toLowerCase().includes(searchQuery.toLowerCase()) ||
      request.destinationPort
        .toLowerCase()
        .includes(searchQuery.toLowerCase()) ||
      request.commodity.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesMode = modeFilter === "all" || request.mode === modeFilter;
    const matchesType =
      typeFilter === "all" || request.shipmentType === typeFilter;

    return matchesSearch && matchesMode && matchesType;
  });

  const handleView = (id: number) => {
    console.log("Viewing request:", id);
    router.push(`/requests/${id}`);
  };

  const handleEdit = (id: number) => {
    console.log("Editing request:", id);
  };

  const handleDelete = (id: number) => {
    console.log("Deleting request:", id);
  };

  const handleCreateRequest = () => {
    router.push("/bco/requests/create");
  };

  return (
    <div className="mx-auto p-6">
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
          <Button
            onClick={handleCreateRequest}
            className="flex items-center gap-2"
          >
            <Plus className="h-4 w-4" />
            Create Request
          </Button>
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
          Showing {filteredRequests.length} of {sampleRequests.length} requests
        </p>
      </div>

      <Tabs defaultValue="myRequest" className="">
        <TabsList>
          <TabsTrigger value="myRequest">My Requests</TabsTrigger>
          <TabsTrigger value="acceptedRequest">Accepted RFQs</TabsTrigger>
        </TabsList>

        <TabsContent value="myRequest">
          {/* Mobile Cards */}
          <div className="block space-y-4 lg:hidden">
            {filteredRequests.map(request => (
              <RequestCard
                key={request.id}
                request={request}
                onView={handleView}
                onEdit={handleEdit}
                onDelete={handleDelete}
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
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
          </div>
        </TabsContent>
        <TabsContent value="acceptedRequest">
          {/* Mobile Cards */}
          <div className="block space-y-4 lg:hidden">
            {filteredRequests.map(request => (
              <RequestCard
                key={request.id}
                request={request}
                onView={handleView}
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
            <RequestTable requests={filteredRequests} onView={handleView} />
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
