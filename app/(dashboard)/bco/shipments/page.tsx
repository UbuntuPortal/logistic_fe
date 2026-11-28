"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Calendar,
  Edit,
  ExternalLink,
  Eye,
  Filter,
  List,
  Map,
  MapPin,
  MoreHorizontal,
  Package,
  Plus,
  Search,
  Ship,
  Truck,
  X,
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
import {
  ShipmentResponse,
  useDeleteShipment,
  useShipments,
} from "@/app/(dashboard)/ff/shipments/services/shipmentApi";

export default function ShipmentsListPage() {
  const router = useRouter();

  // Use TanStack Query hooks
  const { data: shipments = [], isLoading, error } = useShipments();
  const deleteShipmentMutation = useDeleteShipment();

  const [searchQuery, setSearchQuery] = useState("");
  const [trackingIdSearch, setTrackingIdSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [modeFilter, setModeFilter] = useState<string>("all");
  const [viewMode, setViewMode] = useState<"list" | "map">("list");
  const [selectedShipment, setSelectedShipment] =
    useState<ShipmentResponse | null>(null);
  const [showAdvancedSearch, setShowAdvancedSearch] = useState(false);

  // Handle error from useShipments
  if (error) {
    toast.error("Failed to load shipments", {
      description: "Please try again later",
    });
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Delivered":
        return "border-green-200 bg-green-50 text-green-700";
      case "In Transit":
        return "border-yellow-200 bg-yellow-50 text-yellow-700";
      case "Pending":
        return "border-blue-200 bg-blue-50 text-blue-700";
      case "Cancelled":
        return "border-red-200 bg-red-50 text-red-700";
      default:
        return "border-gray-200 bg-gray-50 text-gray-700";
    }
  };

  const filteredShipments = shipments
    .filter(shipment => {
      // Tracking ID search takes priority (exact match preferred)
      const matchesTrackingId =
        trackingIdSearch.trim() === "" ||
        shipment.tracking_id
          ?.toLowerCase()
          .includes(trackingIdSearch.toLowerCase());

      // General search across multiple fields
      const matchesGeneralSearch =
        searchQuery.trim() === "" ||
        shipment.tracking_id
          ?.toLowerCase()
          .includes(searchQuery.toLowerCase()) ||
        shipment.shipper.toLowerCase().includes(searchQuery.toLowerCase()) ||
        shipment.commodity_name
          .toLowerCase()
          .includes(searchQuery.toLowerCase()) ||
        shipment.origin_port
          .toLowerCase()
          .includes(searchQuery.toLowerCase()) ||
        shipment.destination_port
          .toLowerCase()
          .includes(searchQuery.toLowerCase());

      const matchesStatus =
        statusFilter === "all" || shipment.status === statusFilter;
      const matchesType =
        typeFilter === "all" || shipment.shipment_type === typeFilter;
      const matchesMode =
        modeFilter === "all" || shipment.shipment_mode === modeFilter;

      return (
        matchesTrackingId &&
        matchesGeneralSearch &&
        matchesStatus &&
        matchesType &&
        matchesMode
      );
    })
    .sort((a, b) => {
      // Sort exact tracking ID matches to the top
      if (trackingIdSearch.trim()) {
        const aExact =
          a.tracking_id?.toLowerCase() === trackingIdSearch.toLowerCase();
        const bExact =
          b.tracking_id?.toLowerCase() === trackingIdSearch.toLowerCase();
        if (aExact && !bExact) return -1;
        if (bExact && !aExact) return 1;
      }
      return 0;
    });

  const clearAllFilters = () => {
    setSearchQuery("");
    setTrackingIdSearch("");
    setStatusFilter("all");
    setTypeFilter("all");
    setModeFilter("all");
  };

  const handleDeleteShipment = async (id: string) => {
    if (!confirm("Are you sure you want to delete this shipment?")) return;

    deleteShipmentMutation.mutate(id, {
      onSuccess: () => {
        toast.success("Shipment deleted successfully");
      },
      onError: (error: any) => {
        console.error("Error deleting shipment:", error);
        toast.error("Failed to delete shipment", {
          description:
            error.response?.data?.message || "Please try again later",
        });
      },
    });
  };

  // Generate map URL based on shipment route
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const generateMapUrl = (originPort: string, destinationPort: string) => {
    const encodedOrigin = encodeURIComponent(originPort);
    const encodedDestination = encodeURIComponent(destinationPort);
    return `https://www.google.com/maps/embed/v1/directions?key=AIzaSyBFw0Qbyq9zTFTd-tUY6dKVnYoANkOjkZI&origin=${encodedOrigin}&destination=${encodedDestination}&mode=driving`;
  };

  // Get coordinates for shipment markers (simplified - in real app you'd geocode)
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const getShipmentMarkers = () => {
    return filteredShipments.map((shipment, index) => ({
      ...shipment,
      // Mock coordinates - in real app, geocode the ports
      lat: 37.7749 + index * 0.1,
      lng: -122.4194 + index * 0.1,
    }));
  };

  if (isLoading) {
    return (
      <div className="container mx-auto max-w-7xl px-4 py-6">
        <div className="flex min-h-[400px] items-center justify-center">
          <div className="text-center">
            <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
            <p className="text-gray-600">Loading shipments...</p>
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
          <h1 className="text-2xl font-bold">Shipments</h1>
          <p className="text-gray-600">Manage and track all your shipments</p>
        </div>
        <div className="flex space-x-2">
          <div className="flex rounded-lg border">
            <Button
              variant={viewMode === "list" ? "default" : "ghost"}
              size="sm"
              onClick={() => setViewMode("list")}
              className="rounded-r-none"
            >
              <List className="mr-2 h-4 w-4" />
              List
            </Button>
            <Button
              variant={viewMode === "map" ? "default" : "ghost"}
              size="sm"
              onClick={() => setViewMode("map")}
              className="rounded-l-none"
            >
              <Map className="mr-2 h-4 w-4" />
              Map
            </Button>
          </div>
          <Button onClick={() => router.push("/ff/shipments/create")}>
            <Plus className="mr-2 h-4 w-4" />
            Create Shipment
          </Button>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="flex items-center justify-between p-6">
            <div>
              <p className="text-sm font-medium text-gray-600">
                Total Shipments
              </p>
              <p className="text-2xl font-bold">{shipments.length}</p>
            </div>
            <Package className="h-8 w-8 text-blue-600" />
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center justify-between p-6">
            <div>
              <p className="text-sm font-medium text-gray-600">In Transit</p>
              <p className="text-2xl font-bold">
                {shipments.filter(s => s.status === "In Transit").length}
              </p>
            </div>
            <Ship className="h-8 w-8 text-yellow-600" />
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center justify-between p-6">
            <div>
              <p className="text-sm font-medium text-gray-600">Delivered</p>
              <p className="text-2xl font-bold">
                {shipments.filter(s => s.status === "Delivered").length}
              </p>
            </div>
            <MapPin className="h-8 w-8 text-green-600" />
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center justify-between p-6">
            <div>
              <p className="text-sm font-medium text-gray-600">Pending</p>
              <p className="text-2xl font-bold">
                {shipments.filter(s => s.status === "Pending").length}
              </p>
            </div>
            <Calendar className="h-8 w-8 text-blue-600" />
          </CardContent>
        </Card>
      </div>

      {/* Enhanced Search Section */}
      <Card className="mb-6">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center space-x-2">
              <Search className="h-5 w-5" />
              <span>Search & Filters</span>
            </CardTitle>
            <div className="flex items-center space-x-2">
              {(trackingIdSearch ||
                searchQuery ||
                statusFilter !== "all" ||
                typeFilter !== "all" ||
                modeFilter !== "all") && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={clearAllFilters}
                  className="text-gray-600"
                >
                  <X className="mr-2 h-4 w-4" />
                  Clear All
                </Button>
              )}
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowAdvancedSearch(!showAdvancedSearch)}
                className="text-gray-600"
              >
                <Filter className="mr-2 h-4 w-4" />
                {showAdvancedSearch ? "Hide" : "Advanced"}
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Quick Tracking Search */}
          <div className="relative">
            <Truck className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-primary" />
            <Input
              placeholder="Enter tracking ID for instant search..."
              value={trackingIdSearch}
              onChange={e => setTrackingIdSearch(e.target.value)}
              className="text-md pl-12"
            />
            {trackingIdSearch && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setTrackingIdSearch("")}
                className="absolute right-2 top-1/2 h-7 w-7 -translate-y-1/2 p-0"
              >
                <X className="h-4 w-4" />
              </Button>
            )}
          </div>

          {/* Advanced Search - Collapsible */}
          {showAdvancedSearch && (
            <div className="space-y-4 border-t pt-4">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                  <Input
                    placeholder="Search by shipper, commodity, ports..."
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger>
                    <SelectValue placeholder="All Statuses" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Statuses</SelectItem>
                    <SelectItem value="Pending">Pending</SelectItem>
                    <SelectItem value="In Transit">In Transit</SelectItem>
                    <SelectItem value="Delivered">Delivered</SelectItem>
                    <SelectItem value="Cancelled">Cancelled</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={typeFilter} onValueChange={setTypeFilter}>
                  <SelectTrigger>
                    <SelectValue placeholder="All Types" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    <SelectItem value="Import">Import</SelectItem>
                    <SelectItem value="Export">Export</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={modeFilter} onValueChange={setModeFilter}>
                  <SelectTrigger>
                    <SelectValue placeholder="All Modes" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Modes</SelectItem>
                    <SelectItem value="Air Freight">Air Freight</SelectItem>
                    <SelectItem value="Land Freight">Land Freight</SelectItem>
                    <SelectItem value="Sea Freight SSL">
                      Sea Freight SSL
                    </SelectItem>
                    <SelectItem value="Sea Freight LCL">
                      Sea Freight LCL
                    </SelectItem>
                    <SelectItem value="Sea Freight FCL">
                      Sea Freight FCL
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}

          {/* Active Filters Display */}
          {(trackingIdSearch ||
            searchQuery ||
            statusFilter !== "all" ||
            typeFilter !== "all" ||
            modeFilter !== "all") && (
            <div className="flex flex-wrap gap-2 border-t pt-4">
              <span className="text-sm font-medium text-gray-600">
                Active filters:
              </span>
              {trackingIdSearch && (
                <Badge variant="secondary" className="flex items-center gap-1">
                  Tracking: {trackingIdSearch}
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setTrackingIdSearch("")}
                    className="h-4 w-4 p-0 hover:bg-transparent"
                  >
                    <X className="h-3 w-3" />
                  </Button>
                </Badge>
              )}
              {searchQuery && (
                <Badge variant="secondary" className="flex items-center gap-1">
                  Search: {searchQuery}
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setSearchQuery("")}
                    className="h-4 w-4 p-0 hover:bg-transparent"
                  >
                    <X className="h-3 w-3" />
                  </Button>
                </Badge>
              )}
              {statusFilter !== "all" && (
                <Badge variant="secondary" className="flex items-center gap-1">
                  Status: {statusFilter}
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setStatusFilter("all")}
                    className="h-4 w-4 p-0 hover:bg-transparent"
                  >
                    <X className="h-3 w-3" />
                  </Button>
                </Badge>
              )}
              {typeFilter !== "all" && (
                <Badge variant="secondary" className="flex items-center gap-1">
                  Type: {typeFilter}
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setTypeFilter("all")}
                    className="h-4 w-4 p-0 hover:bg-transparent"
                  >
                    <X className="h-3 w-3" />
                  </Button>
                </Badge>
              )}
              {modeFilter !== "all" && (
                <Badge variant="secondary" className="flex items-center gap-1">
                  Mode: {modeFilter}
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setModeFilter("all")}
                    className="h-4 w-4 p-0 hover:bg-transparent"
                  >
                    <X className="h-3 w-3" />
                  </Button>
                </Badge>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Content Area - List or Map View */}
      {viewMode === "list" ? (
        /* Shipments Table */
        <Card>
          <CardHeader>
            <CardTitle>Shipments ({filteredShipments.length})</CardTitle>
          </CardHeader>
          <CardContent>
            {filteredShipments.length === 0 ? (
              <div className="py-8 text-center">
                <Package className="mx-auto mb-4 h-12 w-12 text-gray-400" />
                <p className="text-lg font-medium text-gray-900">
                  No shipments found
                </p>
                <p className="text-gray-600">
                  {trackingIdSearch ||
                  searchQuery ||
                  statusFilter !== "all" ||
                  typeFilter !== "all" ||
                  modeFilter !== "all"
                    ? "Try adjusting your filters"
                    : "Create your first shipment to get started"}
                </p>
                {!trackingIdSearch &&
                  !searchQuery &&
                  statusFilter === "all" &&
                  typeFilter === "all" &&
                  modeFilter === "all" && (
                    <Button
                      className="mt-4"
                      onClick={() => router.push("/ff/shipments/create")}
                    >
                      <Plus className="mr-2 h-4 w-4" />
                      Create Shipment
                    </Button>
                  )}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Tracking ID</TableHead>
                      <TableHead>Route</TableHead>
                      <TableHead>Commodity</TableHead>
                      <TableHead>Shipper</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Mode</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Delivery Date</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredShipments.map(shipment => {
                      const isExactMatch =
                        trackingIdSearch.trim() &&
                        shipment.tracking_id?.toLowerCase() ===
                          trackingIdSearch.toLowerCase();

                      return (
                        <TableRow
                          key={shipment.id}
                          className={
                            isExactMatch ? "border-primary/20 bg-primary/5" : ""
                          }
                        >
                          <TableCell className="font-mono font-medium">
                            <span
                              className={
                                isExactMatch ? "font-bold text-primary" : ""
                              }
                            >
                              {shipment.tracking_id}
                            </span>
                            {isExactMatch && (
                              <Badge variant="default" className="ml-2 text-xs">
                                Exact Match
                              </Badge>
                            )}
                          </TableCell>
                          <TableCell>
                            <div className="text-sm">
                              <div className="font-medium">
                                {shipment.origin_port}
                              </div>
                              <div className="text-gray-500">
                                → {shipment.destination_port}
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="text-sm">
                              <div className="font-medium">
                                {shipment.commodity_name}
                              </div>
                              <div className="text-gray-500">
                                {shipment.cargo_quantity} units,{" "}
                                {shipment.total_cargo_weight}{" "}
                                {shipment.cargo_weight_measurement || "kg"}
                              </div>
                            </div>
                          </TableCell>
                          <TableCell className="font-medium">
                            {shipment.shipper}
                          </TableCell>
                          <TableCell>{shipment.shipment_type}</TableCell>
                          <TableCell>{shipment.shipment_mode}</TableCell>
                          <TableCell>
                            <Badge
                              className={getStatusColor(shipment?.status ?? "")}
                            >
                              {shipment.status}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            {new Date(
                              shipment.estimated_delivery
                            ).toLocaleDateString()}
                          </TableCell>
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
                                    router.push(`/ff/shipments/${shipment.id}`)
                                  }
                                >
                                  <Eye className="mr-2 h-4 w-4" />
                                  View Details
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  onClick={() => {
                                    setSelectedShipment(shipment);
                                    setViewMode("map");
                                  }}
                                >
                                  <MapPin className="mr-2 h-4 w-4" />
                                  View on Map
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  onClick={() =>
                                    router.push(
                                      `/ff/shipments/${shipment.id}/edit`
                                    )
                                  }
                                >
                                  <Edit className="mr-2 h-4 w-4" />
                                  Edit
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem
                                  onClick={() =>
                                    handleDeleteShipment(shipment?.id ?? "")
                                  }
                                  className="text-red-600"
                                >
                                  Delete
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      ) : (
        /* Map View */
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Map */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <MapPin className="h-5 w-5" />
                  <span>Shipment Routes</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <div className="h-96 overflow-hidden rounded-b-lg bg-gray-200">
                  {selectedShipment ? (
                    <iframe
                      // placeholder image url
                      src="https://www.google.com/maps/embed?pb=!1m28!1m12!1m3!1d6122065.651254484!2d-132.6449429078125!3d37.39460349999999!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!4m13!3e0!4m5!1s0x808f7e8a54f9d273%3A0xaa7d6d15e89d301!2sSan%20Francisco%2C%20CA!3m2!1d37.7749295!2d-122.4194155!4m5!1s0x80c2c75ddc27da13%3A0xe22fdf6f254608f4!2sLos%20Angeles%2C%20CA!3m2!1d34.0522342!2d-118.2436849!5e0!3m2!1sen!2sus!4v1715695012!5m2!1sen!2sus"
                      width="100%"
                      height="100%"
                      style={{ border: 0 }}
                      allowFullScreen={false}
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center">
                      <div className="text-center">
                        <MapPin className="mx-auto mb-2 h-8 w-8 text-gray-400" />
                        <p className="text-gray-600">
                          Select a shipment to view its route
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Shipment List Sidebar */}
          <div className="lg:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle>Shipments ({filteredShipments.length})</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <div className="max-h-96 overflow-y-auto">
                  {filteredShipments.length === 0 ? (
                    <div className="p-6 text-center">
                      <Package className="mx-auto mb-2 h-8 w-8 text-gray-400" />
                      <p className="text-gray-600">No shipments found</p>
                    </div>
                  ) : (
                    <div className="space-y-2 p-4">
                      {filteredShipments.map(shipment => (
                        <div
                          key={shipment.id}
                          className={`cursor-pointer rounded-lg border p-4 transition-colors hover:bg-gray-50 ${
                            selectedShipment?.id === shipment.id
                              ? "border-blue-300 bg-blue-50"
                              : "border-gray-200"
                          }`}
                          onClick={() => setSelectedShipment(shipment)}
                        >
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="font-mono text-sm font-medium">
                                #{shipment.tracking_id}
                              </div>
                              <div className="mt-1 text-sm text-gray-600">
                                {shipment.origin_port} →{" "}
                                {shipment.destination_port}
                              </div>
                              <div className="mt-1 text-xs text-gray-500">
                                {shipment.commodity_name}
                              </div>
                              <div className="mt-2">
                                <Badge
                                  className={getStatusColor(
                                    shipment?.status ?? ""
                                  )}
                                >
                                  {shipment.status}
                                </Badge>
                              </div>
                            </div>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" className="h-8 w-8 p-0">
                                  <MoreHorizontal className="h-4 w-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem
                                  onClick={() =>
                                    router.push(
                                      `/ff/shipments/${shipment.id}/view`
                                    )
                                  }
                                >
                                  <Eye className="mr-2 h-4 w-4" />
                                  View Details
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  onClick={() =>
                                    router.push(`/ff/shipments/${shipment.id}`)
                                  }
                                >
                                  <ExternalLink className="mr-2 h-4 w-4" />
                                  Track Shipment
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  onClick={() =>
                                    router.push(
                                      `/ff/shipments/${shipment.id}/edit`
                                    )
                                  }
                                >
                                  <Edit className="mr-2 h-4 w-4" />
                                  Edit
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem
                                  onClick={() =>
                                    handleDeleteShipment(shipment?.id ?? "")
                                  }
                                  className="text-red-600"
                                >
                                  Delete
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {/* Selected Shipment Details (when in map view) */}
      {viewMode === "map" && selectedShipment && (
        <Card className="mt-6">
          <CardHeader>
            <CardTitle>
              Shipment Details - #{selectedShipment.tracking_id}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              <div>
                <h4 className="mb-2 font-medium">Route Information</h4>
                <div className="space-y-2 text-sm">
                  <div>
                    <span className="text-gray-500">Origin:</span>{" "}
                    <span className="font-medium">
                      {selectedShipment.origin_port}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-500">Destination:</span>{" "}
                    <span className="font-medium">
                      {selectedShipment.destination_port}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-500">Mode:</span>{" "}
                    <span className="font-medium">
                      {selectedShipment.shipment_mode}
                    </span>
                  </div>
                </div>
              </div>
              <div>
                <h4 className="mb-2 font-medium">Cargo Information</h4>
                <div className="space-y-2 text-sm">
                  <div>
                    <span className="text-gray-500">Commodity:</span>{" "}
                    <span className="font-medium">
                      {selectedShipment.commodity_name}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-500">Quantity:</span>{" "}
                    <span className="font-medium">
                      {selectedShipment.cargo_quantity} units
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-500">Weight:</span>{" "}
                    <span className="font-medium">
                      {selectedShipment.total_cargo_weight}{" "}
                      {selectedShipment.cargo_weight_measurement || "kg"}
                    </span>
                  </div>
                </div>
              </div>
              <div>
                <h4 className="mb-2 font-medium">Status & Delivery</h4>
                <div className="space-y-2 text-sm">
                  <div>
                    <span className="text-gray-500">Status:</span>{" "}
                    <Badge
                      className={getStatusColor(selectedShipment?.status ?? "")}
                    >
                      {selectedShipment.status}
                    </Badge>
                  </div>
                  <div>
                    <span className="text-gray-500">Shipper:</span>{" "}
                    <span className="font-medium">
                      {selectedShipment.shipper}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-500">Est. Delivery:</span>{" "}
                    <span className="font-medium">
                      {new Date(
                        selectedShipment.estimated_delivery
                      ).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              </div>
            </div>
            <div className="mt-4 flex space-x-2">
              <Button
                variant="outline"
                onClick={() =>
                  router.push(`/ff/shipments/${selectedShipment.id}`)
                }
              >
                <ExternalLink className="mr-2 h-4 w-4" />
                Full Tracking Details
              </Button>
              <Button
                variant="outline"
                onClick={() =>
                  router.push(`/ff/shipments/${selectedShipment.id}/edit`)
                }
              >
                <Edit className="mr-2 h-4 w-4" />
                Edit Shipment
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
