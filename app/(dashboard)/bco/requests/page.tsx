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
import { DocumentRequestCard } from "@/components/ff/document-request-card";
import { useRouter } from "next/navigation";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useRequests } from "@/hooks/useRequests";
import type { RequestData } from "@/hooks/useRequests";
import { useSession } from "next-auth/react";
// import { EditRequestModal } from "@/components/requests/EditRequestModal";

type DocumentsTab = "pending" | "accepted" | "rejected";
type ActiveTab = "myRequest" | "acceptedRequest" | "documents";

export default function Request() {
  const router = useRouter();
  const { data: session } = useSession();
  const [searchQuery, setSearchQuery] = useState("");
  const [modeFilter, setModeFilter] = useState<string>("all");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [activeTab, setActiveTab] = useState<ActiveTab>("myRequest");
  const [documentsTab, setDocumentsTab] = useState<DocumentsTab>("pending");

  const isDocumentBased = (r: RequestData) => {
    const ci = (r?.credential_invoice ?? "").toString().trim();
    const pl = (r?.packing_list ?? "").toString().trim();
    const bol = (r?.bill_of_landing ?? "").toString().trim();
    return ci.length > 0 && pl.length > 0 && bol.length > 0;
  };
  // const [editingRequest, setEditingRequest] = useState<RequestData | null>(
  //   null
  // );
  // const [editModalOpen, setEditModalOpen] = useState(false);

  // Fetch requests from API
  const { data: requests = [], isLoading, error } = useRequests();

  // Get user role
  const userRole = session?.user?.role;

  // Filter function for search and filters (excluding status)
  const getFilteredRequests = (
    statusFilter?: "pending" | "accepted" | "rejected"
  ) => {
    return requests.filter(request => {
      const matchesSearch =
        (request.shipper?.toLowerCase() || "").includes(
          searchQuery.toLowerCase()
        ) ||
        (request.consignee?.toLowerCase() || "").includes(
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
      const matchesStatus = !statusFilter || request.status === statusFilter;

      return matchesSearch && matchesMode && matchesType && matchesStatus;
    });
  };

  // Separate filtered data for each tab
  const myRequests = requests.filter((request: RequestData) => {
    const matchesSearch =
      (request.shipper?.toLowerCase() || "").includes(
        searchQuery.toLowerCase()
      ) ||
      (request.consignee?.toLowerCase() || "").includes(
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

    // Only show pending and rejected requests in "My Requests"
    const isMyRequest =
      request.status === "pending" || request.status === "rejected";

    return matchesSearch && matchesMode && matchesType && isMyRequest;
  });

  const acceptedRequests = getFilteredRequests("accepted").filter(
    r => !isDocumentBased(r)
  ); // Only accepted non-document-based requests

  const handleView = (id: string) => {
    console.log("Viewing request:", id);
    router.push(`/bco/requests/${id}`);
  };

  // const handleEdit = (id: string) => {
  //   const requestToEdit = requests.find(req => req.id === id);
  //   if (requestToEdit) {
  //     // Check if user is BCO and request is in pending status
  //     if (
  //       userRole === "beneficial_cargo_owner" &&
  //       requestToEdit.status === "pending"
  //     ) {
  //       setEditingRequest(requestToEdit);
  //       setEditModalOpen(true);
  //     } else if (userRole !== "beneficial_cargo_owner") {
  //       console.log("Only BCOs can edit requests");
  //     } else if (requestToEdit.status !== "pending") {
  //       console.log("Only pending requests can be edited");
  //     }
  //   }
  // };

  // const handleCloseEditModal = () => {
  //   setEditModalOpen(false);
  //   setEditingRequest(null);
  // };

  const handleDelete = (id: string) => {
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

      {!isLoading && !error && (
        <Tabs
          value={activeTab}
          onValueChange={v => setActiveTab(v as ActiveTab)}
          className=""
        >
          {/* Results summary above tab triggers */}
          <div className="mb-2 text-sm text-gray-600">
            {(() => {
              if (activeTab === "myRequest") {
                return (
                  <p>
                    Showing {myRequests.length} of {requests.length} requests
                    (pending & rejected)
                  </p>
                );
              }
              if (activeTab === "acceptedRequest") {
                return (
                  <p>
                    Showing {acceptedRequests.length} of {requests.length}{" "}
                    requests (accepted)
                  </p>
                );
              }
              if (activeTab === "documents") {
                const docsAll = requests.filter(r => isDocumentBased(r));
                const docs = getFilteredRequests(documentsTab).filter(r =>
                  isDocumentBased(r)
                );
                return (
                  <p>
                    Showing {docs.length} of {docsAll.length} document-based
                    requests ({documentsTab})
                  </p>
                );
              }
              return null;
            })()}
          </div>

          <TabsList>
            <TabsTrigger value="myRequest">My Requests</TabsTrigger>
            <TabsTrigger value="acceptedRequest">Accepted RFQs</TabsTrigger>
            <TabsTrigger value="documents">
              Documents ({requests.filter(r => isDocumentBased(r)).length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="myRequest">
            {/* Mobile Cards */}
            <div className="block space-y-4 lg:hidden">
              {myRequests.map(request => (
                <RequestCard
                  key={request.id}
                  request={request}
                  onView={handleView}
                  // onEdit={
                  //   userRole === "beneficial_cargo_owner" &&
                  //   request.status === "pending"
                  //     ? handleEdit
                  //     : undefined
                  // }
                  onDelete={
                    userRole === "beneficial_cargo_owner" &&
                    request.status === "pending"
                      ? handleDelete
                      : undefined
                  }
                />
              ))}
              {myRequests.length === 0 && (
                <div className="py-12 text-center text-gray-500">
                  <p>No requests match your current filters</p>
                </div>
              )}
            </div>

            {/* Desktop Table */}
            <div className="hidden lg:block">
              <RequestTable
                requests={myRequests}
                onView={handleView}
                // onEdit={
                //   userRole === "beneficial_cargo_owner" ? handleEdit : undefined
                // }
                onDelete={
                  userRole === "beneficial_cargo_owner"
                    ? handleDelete
                    : undefined
                }
              />
            </div>
          </TabsContent>
          <TabsContent value="acceptedRequest">
            {/* Mobile Cards */}
            <div className="block space-y-4 lg:hidden">
              {acceptedRequests.map(request => (
                <RequestCard
                  key={request.id}
                  request={request}
                  onView={handleView}
                />
              ))}
              {acceptedRequests.length === 0 && (
                <div className="py-12 text-center text-gray-500">
                  <p>No accepted RFQs match your current filters</p>
                </div>
              )}
            </div>

            {/* Desktop Table */}
            <div className="hidden lg:block">
              <RequestTable requests={acceptedRequests} onView={handleView} />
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
                  <TabsTrigger value="rejected">Rejected</TabsTrigger>
                </TabsList>
              </Tabs>
            </div>

            {(() => {
              const docs = getFilteredRequests(documentsTab).filter(r =>
                isDocumentBased(r)
              );
              return (
                <>
                  {/* Mobile Cards */}
                  <div className="block space-y-4 lg:hidden">
                    {docs.map(request => (
                      <DocumentRequestCard
                        key={request.id}
                        request={request}
                        onView={id => router.push(`/bco/requests/${id}`)}
                        onMessage={id =>
                          router.push(`/bco/messaging?requestId=${id}`)
                        }
                      />
                    ))}
                    {docs.length === 0 && (
                      <div className="py-12 text-center text-gray-500">
                        <p>
                          No document-based requests match your current filters
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Desktop Grid */}
                  <div className="hidden lg:grid lg:grid-cols-2 lg:gap-4">
                    {docs.map(request => (
                      <DocumentRequestCard
                        key={request.id}
                        request={request}
                        onView={id => router.push(`/bco/requests/${id}`)}
                        onMessage={id =>
                          router.push(`/bco/messaging?requestId=${id}`)
                        }
                      />
                    ))}
                    {docs.length === 0 && (
                      <div className="py-12 text-center text-gray-500">
                        <p>
                          No document-based requests match your current filters
                        </p>
                      </div>
                    )}
                  </div>
                </>
              );
            })()}
          </TabsContent>
        </Tabs>
      )}

      {/* Edit Request Modal */}
      {/* <EditRequestModal
        request={editingRequest}
        isOpen={editModalOpen}
        onClose={handleCloseEditModal}
      /> */}
    </div>
  );
}
