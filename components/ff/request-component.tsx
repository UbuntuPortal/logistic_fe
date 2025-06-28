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
import { RequestCard, type RequestData } from "@/components/ff/request-card";
import { RequestTable } from "@/components/ff/request-table";
import MultiStepDialog from "./muilti-steps";

// Enhanced sample data with more realistic information

interface RequestProps {
  requests?: RequestData[];
  onViewRequest?: (id: number) => void;
  onEditRequest?: (id: number) => void;
  onDeleteRequest?: (id: number) => void;
}

export default function Request({
  requests = [],
  onViewRequest,
  onEditRequest,
  onDeleteRequest,
}: RequestProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [priorityFilter, setPriorityFilter] = useState<string>("all");

  // Filter requests based on search and filters
  const filteredRequests = requests.filter((request) => {
    const matchesSearch =
      request.requester.toLowerCase().includes(searchQuery.toLowerCase()) ||
      request.originPort.toLowerCase().includes(searchQuery.toLowerCase()) ||
      request.destinationPort
        .toLowerCase()
        .includes(searchQuery.toLowerCase()) ||
      request.commodity.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus =
      statusFilter === "all" || request.status === statusFilter;
    const matchesPriority =
      priorityFilter === "all" || request.priority === priorityFilter;

    return matchesSearch && matchesStatus && matchesPriority;
  });

  const handleView = (id: number) => {
    console.log("Viewing request:", id);
    onViewRequest?.(id);
  };

  const handleEdit = (id: number) => {
    console.log("Editing request:", id);
    onEditRequest?.(id);
  };

  const handleDelete = (id: number) => {
    console.log("Deleting request:", id);
    onDeleteRequest?.(id);
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              RFQs (Request for Quotes)
            </h1>
            <p className="text-gray-600 mt-1">
              Manage all your shipment requests and quotations
            </p>
          </div>
          <MultiStepDialog />
        </div>

        {/* Filters */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center mt-5">
          <div className="relative flex-1 max-w-md bg-white">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Search requests..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>

          <div className="flex gap-2">
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-32">
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="in-progress">In Progress</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
              </SelectContent>
            </Select>

            <Select value={priorityFilter} onValueChange={setPriorityFilter}>
              <SelectTrigger className="w-32">
                <SelectValue placeholder="Priority" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Priority</SelectItem>
                <SelectItem value="high">High</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="low">Low</SelectItem>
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

      {/* Mobile Cards */}
      <div className="block lg:hidden space-y-4">
        {filteredRequests.map((request) => (
          <RequestCard
            key={request.id}
            request={request}
            onView={handleView}
            onEdit={handleEdit}
            onDelete={handleDelete}
          />
        ))}
        {filteredRequests.length === 0 && (
          <div className="text-center py-12 text-gray-500">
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
    </div>
  );
}
