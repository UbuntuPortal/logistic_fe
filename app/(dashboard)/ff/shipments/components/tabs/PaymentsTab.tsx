"use client";

import { useEffect, useState } from "react";
import { Filter, MoreHorizontal, Search } from "lucide-react";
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
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useShipment } from "../../context/ShipmentContext";
import { VendorPaymentType } from "../../types";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "../ui/pagination";

export default function PaymentsTab() {
  const { vendorPayments, markAsPaid, deletePayment } = useShipment();
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"All" | "Paid" | "Pending">(
    "All"
  );
  const [filteredPayments, setFilteredPayments] = useState<VendorPaymentType[]>(
    []
  );
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Enhanced filtering
  useEffect(() => {
    let filtered = vendorPayments;

    // Search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        payment =>
          payment.service.toLowerCase().includes(query) ||
          payment.vendor.toLowerCase().includes(query) ||
          payment.amount.toLowerCase().includes(query) ||
          payment.status.toLowerCase().includes(query)
      );
    }

    // Status filter
    if (statusFilter !== "All") {
      filtered = filtered.filter(payment => payment.status === statusFilter);
    }

    setFilteredPayments(filtered);
    setCurrentPage(1); // Reset to first page when filters change
  }, [searchQuery, statusFilter, vendorPayments]);

  // Pagination calculations
  const totalPages = Math.ceil(filteredPayments.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedPayments = filteredPayments.slice(
    startIndex,
    startIndex + itemsPerPage
  );

  const handlePageChange = (page: number) => {
    setCurrentPage(Math.max(1, Math.min(page, totalPages)));
  };

  const getStatusBadge = (status: string) => {
    return status === "Paid" ? (
      <Badge className="bg-[#f2f5f3] text-[#81d17c] hover:bg-[#f2f5f3]">
        {status}
      </Badge>
    ) : (
      <Badge className="bg-[#fff8f3] text-[#fb5b01] hover:bg-[#fff8f3]">
        {status}
      </Badge>
    );
  };

  const getStatusIndicator = (status: string) => {
    return status === "Paid" ? (
      <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[#81d17c]">
        <div className="h-2 w-2 rounded-full bg-white" />
      </div>
    ) : (
      <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[#fb5b01]">
        <div className="h-2 w-2 rounded-full bg-white" />
      </div>
    );
  };

  const handleMarkAsPaid = async (index: number) => {
    try {
      const result = await markAsPaid(startIndex + index);
      if (result.success) {
        // Show success message or update UI
        console.log(result.message);
      }
    } catch (error) {
      console.error("Failed to mark payment as paid:", error);
    }
  };

  const handleDeletePayment = async (index: number) => {
    if (confirm("Are you sure you want to delete this payment?")) {
      try {
        const result = await deletePayment(startIndex + index);
        if (result.success) {
          console.log(result.message);
        }
      } catch (error) {
        console.error("Failed to delete payment:", error);
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Header with Search and Filters */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold text-[#1e1e1e]">
            Vendor Payments
          </h2>
          <p className="text-sm text-[#969ba0]">
            Manage and track all vendor payments for this shipment
          </p>
        </div>
        <div className="flex gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#969ba0]" />
            <Input
              type="text"
              placeholder="Search payments..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-64 border-[#e1e5ea] pl-9 focus:border-[#8bc5e3]"
            />
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="outline"
                className="border-[#e1e5ea] text-[#464255]"
              >
                <Filter className="mr-2 h-4 w-4" />
                {statusFilter}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onClick={() => setStatusFilter("All")}>
                All Status
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setStatusFilter("Paid")}>
                Paid Only
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setStatusFilter("Pending")}>
                Pending Only
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-lg bg-[#8BC5E326] p-4">
          <div className="text-sm font-medium text-[#464255]">
            Total Payments
          </div>
          <div className="text-2xl font-bold text-[#1e1e1e]">
            {vendorPayments.length}
          </div>
        </div>
        <div className="rounded-lg bg-[#f2f5f3] p-4">
          <div className="text-sm font-medium text-[#464255]">Paid</div>
          <div className="text-2xl font-bold text-[#81d17c]">
            {vendorPayments.filter(p => p.status === "Paid").length}
          </div>
        </div>
        <div className="rounded-lg bg-[#fff8f3] p-4">
          <div className="text-sm font-medium text-[#464255]">Pending</div>
          <div className="text-2xl font-bold text-[#fb5b01]">
            {vendorPayments.filter(p => p.status === "Pending").length}
          </div>
        </div>
      </div>

      {/* Payments Table */}
      <div className="overflow-hidden rounded-lg border border-[#e1e5ea] bg-white">
        <Table>
          <TableHeader>
            <TableRow className="bg-[#8BC5E326] hover:bg-[#8BC5E326]">
              <TableHead className="font-semibold text-[#464255]">
                Service
              </TableHead>
              <TableHead className="font-semibold text-[#464255]">
                Amount
              </TableHead>
              <TableHead className="font-semibold text-[#464255]">
                Vendor
              </TableHead>
              <TableHead className="font-semibold text-[#464255]">
                Status
              </TableHead>
              <TableHead className="font-semibold text-[#464255]">
                Trade Force
              </TableHead>
              <TableHead className="font-semibold text-[#464255]">
                Payment Date
              </TableHead>
              <TableHead className="font-semibold text-[#464255]">
                Actions
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginatedPayments.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="h-32 text-center">
                  <div className="text-[#969ba0]">
                    {searchQuery || statusFilter !== "All"
                      ? "No payments match your search criteria"
                      : "No vendor payments found"}
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              paginatedPayments.map((payment, index) => (
                <TableRow
                  key={payment.id}
                  className="border-b border-[#e1e5ea] hover:bg-[#8BC5E326]/30"
                >
                  <TableCell className="py-4 font-medium text-[#464255]">
                    {payment.service}
                  </TableCell>
                  <TableCell className="py-4 font-semibold text-[#1e1e1e]">
                    {payment.amount}
                  </TableCell>
                  <TableCell className="py-4 text-[#464255]">
                    {payment.vendor}
                  </TableCell>
                  <TableCell className="py-4">
                    {getStatusBadge(payment.status)}
                  </TableCell>
                  <TableCell className="py-4">
                    {getStatusIndicator(payment.status)}
                  </TableCell>
                  <TableCell className="py-4 text-[#464255]">
                    {payment.paymentDate === "N/A"
                      ? "Pending"
                      : new Date(payment.paymentDate).toLocaleDateString()}
                  </TableCell>
                  <TableCell className="py-4">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 w-8 p-0 text-[#969ba0] hover:text-[#464255]"
                        >
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem
                          onClick={() =>
                            console.log(`View details for ${payment.service}`)
                          }
                        >
                          View Details
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => console.log(`Edit ${payment.service}`)}
                        >
                          Edit Payment
                        </DropdownMenuItem>
                        {payment.status === "Pending" && (
                          <DropdownMenuItem
                            onClick={() => handleMarkAsPaid(index)}
                            className="text-[#81d17c]"
                          >
                            Mark as Paid
                          </DropdownMenuItem>
                        )}
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          className="text-[#fb5b01] focus:text-[#fb5b01]"
                          onClick={() => handleDeletePayment(index)}
                        >
                          Delete Payment
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Enhanced Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <div className="text-sm text-[#969ba0]">
            Showing {startIndex + 1}-
            {Math.min(startIndex + itemsPerPage, filteredPayments.length)} of{" "}
            {filteredPayments.length} payments
          </div>
          <Pagination>
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious
                  onClick={() => handlePageChange(currentPage - 1)}
                  className={
                    currentPage === 1
                      ? "pointer-events-none opacity-50"
                      : "cursor-pointer hover:bg-[#8BC5E326]"
                  }
                />
              </PaginationItem>

              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                // Show first page, last page, current page, and 2 pages around current
                let pageNum;
                if (totalPages <= 5) {
                  pageNum = i + 1;
                } else if (currentPage <= 3) {
                  pageNum = i + 1;
                } else if (currentPage >= totalPages - 2) {
                  pageNum = totalPages - 4 + i;
                } else {
                  pageNum = currentPage - 2 + i;
                }

                return (
                  <PaginationItem key={pageNum}>
                    <PaginationLink
                      onClick={() => handlePageChange(pageNum)}
                      isActive={pageNum === currentPage}
                      className="cursor-pointer hover:bg-[#8BC5E326]"
                    >
                      {pageNum}
                    </PaginationLink>
                  </PaginationItem>
                );
              })}

              <PaginationItem>
                <PaginationNext
                  onClick={() => handlePageChange(currentPage + 1)}
                  className={
                    currentPage === totalPages
                      ? "pointer-events-none opacity-50"
                      : "cursor-pointer hover:bg-[#8BC5E326]"
                  }
                />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        </div>
      )}
    </div>
  );
}
