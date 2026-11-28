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
import { Search, Filter } from "lucide-react";
import { RequestCard } from "@/components/ff/request-card";
import { RequestTable } from "@/components/ff/request-table";
// import MultiStepDialog from "./muilti-steps";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../ui/tabs";
import { useRouter } from "next/navigation";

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

interface RequestProps {
  requests?: RequestData[];
}

export default function Request({ requests = sampleRequests }: RequestProps) {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  // const [statusFilter, setStatusFilter] = useState<string>("all");
  const [modeFilter, setModeFilter] = useState<string>("all");
  // const [priorityFilter, setPriorityFilter] = useState<string>("all");
  const [typeFilter, setTypeFilter] = useState<string>("all");

  // Filter requests based on search and filters
  const filteredRequests = requests.filter(request => {
    const matchesSearch =
      request.requester.toLowerCase().includes(searchQuery.toLowerCase()) ||
      request.originPort.toLowerCase().includes(searchQuery.toLowerCase()) ||
      request.destinationPort
        .toLowerCase()
        .includes(searchQuery.toLowerCase()) ||
      request.commodity.toLowerCase().includes(searchQuery.toLowerCase());

    // const matchesStatus =
    //   statusFilter === "all" || request.status === statusFilter;
    // const matchesPriority =
    //   priorityFilter === "all" || request.priority === priorityFilter;
    const matchesMode = modeFilter === "all" || request.mode === modeFilter;
    const matchesType =
      typeFilter === "all" || request.shipmentType === typeFilter;

    return matchesSearch && matchesMode && matchesType;
    // return matchesSearch && matchesStatus && matchesPriority && matchesMode && matchesType;
  });

  const handleView = (id: number) => {
    console.log("Viewing request:", id);
    // Navigate to the request details page
    router.push(`/ff/request/${id}`);
  };

  const handleEdit = (id: number) => {
    console.log("Editing request:", id);
  };

  const handleAssign = (id: number) => {
    console.log("Assigning request:", id);
  };

  const handleAccept = (id: number) => {
    console.log("Asssigning request:", id);
  };

  const handleDelete = (id: number) => {
    console.log("Deleting request:", id);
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

      <Tabs defaultValue="requests" className="">
        <TabsList>
          <TabsTrigger value="requests">Clients RFQs</TabsTrigger>
          <TabsTrigger value="acceptedRequest">Accepted RFQs</TabsTrigger>
          {/* <TabsTrigger value="myRequest">My Requests</TabsTrigger> */}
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
    </div>
  );
}
