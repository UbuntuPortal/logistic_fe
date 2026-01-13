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
import { DocumentRequestCard } from "@/components/ff/document-request-card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../ui/tabs";
import { CreateWorkflowDialog } from "@/components/workflow-steps/create-workflow-dialog";
import { useRouter } from "next/navigation";
import { useRequests } from "@/hooks/useRequests";
import { useRequestActions } from "@/lib/api/hooks/useRequestActions";
import { useStartConversation } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

type DocumentsTab = "pending" | "accepted" | "rejected";

export default function Request() {
  const router = useRouter();
  const { toast } = useToast();

  // Fetch real data from API
  const { data: apiRequests = [], isLoading, error, refetch } = useRequests();

  // API actions for accept/reject
  const { acceptRequest, rejectRequest } = useRequestActions();

  // Lynuxx* - Chat/Messaging hook for starting conversations
  const { mutateAsync: startConversation, isPending: isStartingChat } =
    useStartConversation();

  // Use API requests directly
  const requests = apiRequests;

  // console.log("The deleted request", requests.find(r => r.id === "11d3ff75-4eb4-486d-a3be-965b205d00de"));

  // State for filters and search
  const [searchQuery, setSearchQuery] = useState("");
  const [modeFilter, setModeFilter] = useState<string>("all");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [activeTab, setActiveTab] = useState("requests");
  const [documentsTab, setDocumentsTab] = useState<DocumentsTab>("pending");

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const isDocumentBased = (r: any) => {
    const ci = (r?.credential_invoice ?? "").toString().trim();
    const pl = (r?.packing_list ?? "").toString().trim();
    const bol = (r?.bill_of_landing ?? "").toString().trim();
    return ci.length > 0 && pl.length > 0 && bol.length > 0;
  };
  const [isWorkflowOpen, setIsWorkflowOpen] = useState(false);
  const [requestId, setRequestId] = useState<string>("");

  // Filter requests based on active tab and search criteria
  const filteredRequests = useMemo(() => {
    let filtered = requests;

    // Filter by tab
    if (activeTab === "documents") {
      // Within documents tab, filter by document-based and sub-status
      filtered = filtered.filter(r => isDocumentBased(r));
      filtered = filtered.filter(r => {
        if (documentsTab === "pending") return r.status === "pending";
        if (documentsTab === "accepted") return r.status === "accepted";
        if (documentsTab === "rejected") return r.status === "rejected";
        return true;
      });
    } else if (activeTab === "acceptedRequest") {
      filtered = filtered.filter(request => request.status === "accepted");
      // console.log("After accepted filter:", filtered.length);
    } else {
      // "requests" tab shows pending and workflow requests
      filtered = filtered.filter(
        request =>
          request.status === "pending" ||
          (request.status === "workflow" && !isDocumentBased(request))
      );
    }

    // Apply search and filter criteria
    const finalFiltered = filtered.filter(request => {
      const matchesSearch =
        (request.shipper?.toLowerCase() || "").includes(
          searchQuery.toLowerCase()
        ) ||
        (request.commodity_name?.toLowerCase() || "").includes(
          searchQuery.toLowerCase()
        ) ||
        (request.origin_port?.toLowerCase() || "").includes(
          searchQuery.toLowerCase()
        ) ||
        (request.destination_port?.toLowerCase() || "").includes(
          searchQuery.toLowerCase()
        );

      const matchesMode =
        modeFilter === "all" || request.shipment_mode === modeFilter;
      const matchesType =
        typeFilter === "all" || request.shipment_type === typeFilter;

      return matchesSearch && matchesMode && matchesType;
    });

    return finalFiltered;
  }, [requests, activeTab, documentsTab, searchQuery, modeFilter, typeFilter]);

  const handleApplyWorkflow = (id: string) => {
    setRequestId(id);
    setIsWorkflowOpen(true);
  };

  const handleView = (id: string) => {
    router.push(`/ff/request/${id}`);
  };

  const handleAccept = (id: string) => {
    acceptRequest(id);
    setTimeout(() => router.push(`/ff/shipments/create?requestId=${id}`), 1000);
  };

  const handleReject = (id: string) => {
    rejectRequest(id);
  };

  const handleAssign = () => {
    // TODO: Add API call to assign request
  };

  // Lynuxx* - Handle starting a chat conversation with BCO
  const handleMessage = async (requestId: string, bcoEmail: string) => {
    try {
      const response = await startConversation({ email: bcoEmail });

      toast({
        title: "Conversation started",
        description: "Redirecting to messaging...",
      });

      // Navigate to messaging page with the new chat
      router.push(`/ff/messaging?chatId=${response.chat_id}`);
    } catch (error) {
      console.error("Failed to start conversation:", error);
      toast({
        title: "Failed to start conversation",
        description: "Please try again later.",
        variant: "destructive",
      });
    }
  };

  const selectedRequest = useMemo(
    () => apiRequests.find(r => r.id === requestId),
    [apiRequests, requestId]
  );

  return (
    <div className="mx-auto max-w-7xl p-6">
      <CreateWorkflowDialog
        open={isWorkflowOpen}
        onOpenChange={setIsWorkflowOpen}
        requestId={requestId}
        bcoName={selectedRequest?.bco_name}
        onSuccess={() => {
          // Immediate invalidation
          refetch();

          // Delayed invalidation to handle race conditions
          setTimeout(() => {
            refetch();
          }, 1000);

          setTimeout(() => {
            refetch();
          }, 3000);
        }}
      />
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
                <SelectItem value="Air">Air</SelectItem>
                <SelectItem value="Land">Land</SelectItem>
                <SelectItem value="Sea - SSL">Sea - SSL</SelectItem>
                <SelectItem value="Sea - LCL">Sea - LCL</SelectItem>
                <SelectItem value="Sea - FCL">Sea - FCL</SelectItem>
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
          <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-2 border-gray-300 border-t-primary-600"></div>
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
                  r =>
                    r.status === "pending" ||
                    r.status === "workflow" ||
                    !isDocumentBased(r)
                ).length
              }
              )
            </TabsTrigger>
            <TabsTrigger value="acceptedRequest">
              Accepted RFQs (
              {
                requests.filter(
                  r => r.status === "accepted" && !isDocumentBased(r)
                ).length
              }
              )
            </TabsTrigger>
            <TabsTrigger value="documents">
              Documents ({requests.filter(r => isDocumentBased(r)).length})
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
                  onApplyWorkflow={handleApplyWorkflow}
                  onAccept={handleAccept}
                  onReject={handleReject}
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
                onApplyWorkflow={handleApplyWorkflow}
                onAccept={handleAccept}
                onReject={handleReject}
                onMessage={handleMessage}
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
                  onApplyWorkflow={handleApplyWorkflow}
                  onView={handleView}
                  onAssign={handleAssign}
                  onReject={handleReject}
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
                onApplyWorkflow={handleApplyWorkflow}
                onView={handleView}
                onAssign={handleAssign}
                onReject={handleReject}
                onMessage={handleMessage}
              />
            </div>
          </TabsContent>

          <TabsContent value="documents">
            <div className="mb-4">
              <Tabs
                value={documentsTab}
                onValueChange={v => setDocumentsTab(v as DocumentsTab)}
              >
                <TabsList>
                  <TabsTrigger value="pending">Pending</TabsTrigger>
                  <TabsTrigger value="accepted">Accepted</TabsTrigger>
                </TabsList>
              </Tabs>
            </div>

            {/* Mobile Cards
            <div className="block space-y-4 lg:hidden">
              {filteredRequests.map(request => (
                <DocumentRequestCard
                  key={request.id}

                  request={request}
                  onView={handleView}
                  onReject={handleReject}
                  onMessage={id => router.push(`/ff/messaging?requestId=${id}`)}
                />
              ))}
              {filteredRequests.length === 0 && (
                <div className="py-12 text-center text-gray-500">
                  <p>No document-based requests match your current filters</p>
                </div>
              )}
            </div> */}

            <div className="grid gap-2 lg:grid-cols-2 lg:gap-4">
              {filteredRequests.map(request => (
                <DocumentRequestCard
                  key={request.id}
                  request={request}
                  onView={handleView}
                  onAccept={handleAccept}
                  onApplyWorkflow={handleApplyWorkflow}
                  onReject={handleReject}
                  onMessage={id => router.push(`/ff/messaging?requestId=${id}`)}
                />
              ))}
              {filteredRequests.length === 0 && (
                <div className="py-12 text-center text-gray-500">
                  <p>No document-based requests match your current filters</p>
                </div>
              )}
            </div>
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}
