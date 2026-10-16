"use client";
import Link from "next/link";
import { useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import { EditIcon, Loader, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  CreateVendor,
  useDeleteVendor,
  useUpdateVendor,
  useVendors,
  type CreateVendorPayload,
} from "@/lib/api";

interface Vendor {
  vendor_id: string;
  name: string;
  email: string;
  payment_timing: string;
  days_due: string;
  percentage_due: string;
  payment_method: string;
  service_ids: number[];
  services: Array<{ id: string; name: string }>;
  country?: string;
  bank_name?: string;
  account_number?: string;
  mobile_network?: string;
  mobile_code?: string;
}

interface VendorTableRowProps {
  vendor: CreateVendor;
  handleEdit: (id: string) => void;
  handleRemove: (id: string) => void;
}

const VendorTableRow = ({
  vendor,
  handleEdit,
  handleRemove,
}: VendorTableRowProps) => {
  const handleRowClick = (e: React.MouseEvent) => {
    // Don't navigate if clicking on checkbox
    if ((e.target as HTMLElement).closest('input[type="checkbox"]')) {
      return;
    }
    // Don't navigate if clicking on edit or remove button
    if ((e.target as HTMLElement).closest("button")) {
      return;
    }

    // Navigate to preview page
    window.location.href = `/ff/vendors-lsp/preview/${vendor.vendor_id}`;
  };

  return (
    <tr
      className="smallerText scrollbar-hide cursor-pointer border-b border-[#F2F2F2] font-poppins font-semibold text-[#000000] transition-colors duration-200 hover:bg-primary md:text-xs md:font-bold"
      onClick={handleRowClick}
    >
      <td className="w-8 bg-[#FFFFFF] px-2 py-4 text-left md:w-1/12 md:px-4">
        <input
          type="checkbox"
          id="select"
          title="Select all"
          className="h-3 w-3 md:h-4 md:w-4"
        />
      </td>
      <td className="bg-[#FFFFFF] py-4 text-left uppercase text-primary">
        #{vendor?.vendor_id?.substring(0, 8)}
      </td>
      <td className="bg-[#FFFFFF] px-2 py-4 text-left md:px-0">
        {vendor.payment_timing === "AFTER" ? "After Service" : "Before Service"}
      </td>
      <td className="bg-[#FFFFFF] px-2 py-4 text-left md:px-0">
        {vendor.name}
      </td>
      <td className="bg-[#FFFFFF] px-2 py-4 text-left md:px-0">
        {vendor?.services ? vendor?.services[0]?.name : ""}
      </td>
      <td className="bg-[#FFFFFF] px-2 py-4 text-left md:px-0">
        {vendor.days_due}
      </td>
      <td className="bg-[#FFFFFF] px-2 py-4 text-left md:px-0">
        {Math.min(Math.round(Number(vendor.percentage_due)))}%
      </td>
      <td className="bg-[#FFFFFF] px-2 py-4 text-left md:px-0">
        <div className="flex items-center space-x-2">
          <Button
            variant="outline"
            size="icon"
            onClick={() => handleEdit(vendor?.vendor_id ?? "")}
          >
            <span className="sr-only">Edit</span>
            <EditIcon className="h-4 w-4" />
          </Button>
          <Button
            variant="destructive"
            size="icon"
            onClick={() => handleRemove(vendor?.vendor_id ?? "")}
          >
            <span className="sr-only">Remove</span>
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </td>
    </tr>
  );
};

export const VendorsButton = () => {
  return (
    <Button
      asChild
      className="float-right rounded-md bg-primary px-4 py-6 text-xs text-white hover:bg-purple-950"
    >
      <Link href="/ff/vendors-lsp/add-vendor">
        <Plus />
        <h6 className="font-bold">Add Vendor</h6>
      </Link>
    </Button>
  );
};

export const VendorForm = () => {
  return (
    <form className="mt-20 space-y-4 font-poppins">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <label className="mb-2 block text-xs font-normal text-gray-700">
            Name
          </label>
          <input
            type="text"
            placeholder="Enter Name"
            className="rounded-xs mt-1 w-full border px-4 py-3 text-xs focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-2 block text-xs font-normal text-gray-700">
            ID
          </label>
          <input
            type="text"
            placeholder="Enter ID"
            className="rounded-xs mt-1 w-full border px-4 py-3 text-xs focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-2 block text-xs font-normal text-gray-700">
            Service
          </label>
          <input
            type="text"
            placeholder="Service"
            className="rounded-xs mt-1 w-full border px-4 py-3 text-xs focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-2 block text-xs font-normal text-gray-700">
            Payment Term
          </label>
          <input
            type="text"
            placeholder="Payment Term"
            className="rounded-xs mt-1 w-full border px-4 py-3 text-xs focus:outline-none"
          />
        </div>
      </div>
    </form>
  );
};

export const VendorTable = () => {
  // Use TanStack Query hooks instead of manual API calls
  const { data: vendors = [], isLoading, error } = useVendors();
  const updateVendorMutation = useUpdateVendor();
  const deleteVendorMutation = useDeleteVendor();

  const [modalOpen, setModalOpen] = useState(false);
  const [vendorToRemove, setVendorToRemove] = useState<string | null>(null);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [vendorToEdit, setVendorToEdit] = useState<Vendor | null>(null);

  const handleEdit = (id: string) => {
    const vendor = vendors.find(v => v.vendor_id === id);
    if (vendor) {
      setVendorToEdit(vendor as unknown as Vendor);
      setEditModalOpen(true);
    }
  };

  const handleRemove = (id: string) => {
    setVendorToRemove(id);
    setModalOpen(true);
  };

  const confirmRemove = async () => {
    if (vendorToRemove === null) return;

    deleteVendorMutation.mutate(vendorToRemove, {
      onSuccess: () => {
        toast.success("Vendor removed successfully");
        setModalOpen(false);
        setVendorToRemove(null);
      },
      onError: (error: Error) => {
        console.error("Failed to remove vendor:", error);
        const apiMessage = axios.isAxiosError<{ message?: string }>(error)
          ? error.response?.data?.message
          : undefined;
        toast.error(error?.message || apiMessage || "Failed to remove vendor");
        setModalOpen(false);
        setVendorToRemove(null);
      },
    });
  };

  const cancelRemove = () => {
    setModalOpen(false);
    setVendorToRemove(null);
  };

  // Edit modal form handlers
  const handleEditChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    if (!vendorToEdit) return;
    setVendorToEdit({ ...vendorToEdit, [e.target.name]: e.target.value });
  };

  const confirmEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!vendorToEdit) return;

    updateVendorMutation.mutate(
      {
        vendorId: vendorToEdit.vendor_id,
        data: vendorToEdit as unknown as Partial<CreateVendorPayload>,
      },
      {
        onSuccess: () => {
          toast.success("Vendor updated successfully");
          setEditModalOpen(false);
          setVendorToEdit(null);
        },
        onError: (error: Error) => {
          console.error("Failed to update vendor:", error);
          const apiMessage = axios.isAxiosError<{ message?: string }>(error)
            ? error.response?.data?.message
            : undefined;
          toast.error(
            error?.message || apiMessage || "Failed to update vendor"
          );
        },
      }
    );
  };

  const cancelEdit = () => {
    setEditModalOpen(false);
    setVendorToEdit(null);
  };

  const handleRetry = () => {
    window.location.reload();
  };

  // Show loading state during initial fetch
  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader className="animate-spin" />
      </div>
    );
  }

  // Show error state if there was an error fetching data
  if (error) {
    return (
      <div className="flex h-64 flex-col items-center justify-center gap-4 text-lg font-semibold text-gray-500">
        <div className="text-center text-red-500">
          <p className="mb-2 text-xl">⚠️ Failed to load vendors</p>
          <p className="text-sm font-normal">
            {error?.message || String(error)}
          </p>
        </div>
        <button
          onClick={handleRetry}
          className="rounded-md bg-blue-500 px-4 py-2 text-sm font-medium text-white transition-colors duration-200 hover:bg-blue-600"
        >
          Try Again
        </button>
      </div>
    );
  }

  // Only show empty state if successfully fetched but no data
  if (vendors.length === 0) {
    return (
      <div className="flex h-64 flex-col items-center justify-center gap-4 text-lg font-semibold text-gray-500">
        <span>
          No vendors have been added yet. Get started by adding your first
          vendor!
        </span>
        <VendorsButton />
      </div>
    );
  }

  return (
    <div className="relative mt-8">
      {/* Edit Vendor Modal */}
      {editModalOpen && vendorToEdit && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40">
          <form
            className="absolute left-1/2 top-1/2 w-full max-w-3xl -translate-x-1/2 -translate-y-1/2 transform rounded-lg bg-white p-4 shadow-lg"
            onSubmit={confirmEdit}
          >
            <button
              type="button"
              onClick={cancelEdit}
              className="absolute right-3 top-3 text-gray-500 hover:text-gray-700"
              aria-label="Close modal"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
            <h2 className="mb-3 pr-8 text-base font-bold text-gray-900">
              Edit Vendor
            </h2>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              <div className="mb-3">
                <label className="mb-1 block text-xs font-normal text-gray-700">
                  Name
                </label>
                <input
                  name="name"
                  value={vendorToEdit.name}
                  onChange={handleEditChange}
                  className="w-full rounded border px-2 py-1.5 text-sm"
                  required
                  title="Enter name"
                  placeholder="Enter name"
                />
              </div>
              <div className="mb-3">
                <label className="mb-1 block text-xs font-normal text-gray-700">
                  Email
                </label>
                <input
                  name="email"
                  value={vendorToEdit.email}
                  onChange={handleEditChange}
                  className="w-full rounded border px-2 py-1.5 text-sm"
                  required
                  title="Enter email"
                  placeholder="Enter email"
                />
              </div>
              <div className="mb-3">
                <label className="mb-1 block text-xs font-normal text-gray-700">
                  Payment Timing
                </label>
                <select
                  name="payment_timing"
                  value={vendorToEdit.payment_timing}
                  onChange={handleEditChange}
                  className="w-full rounded border px-2 py-1.5 text-sm"
                  required
                  title="Select timing"
                >
                  <option value="" disabled>
                    Select timing
                  </option>
                  <option value="BEFORE">Before Service</option>
                  <option value="AFTER">After Service</option>
                </select>
              </div>
              <div className="mb-3">
                <label className="mb-1 block text-xs font-normal text-gray-700">
                  Payment Method
                </label>
                <select
                  name="payment_method"
                  value={vendorToEdit.payment_method}
                  onChange={handleEditChange}
                  className="w-full rounded border px-2 py-1.5 text-sm"
                  required
                  title="Select method"
                >
                  <option value="" disabled>
                    Select method
                  </option>
                  <option value="BANK">Bank Account</option>
                  <option value="MOBILE_MONEY">Mobile Money</option>
                  <option value="BOTH">Both</option>
                </select>
              </div>
              <div className="mb-3">
                <label className="mb-1 block text-xs font-normal text-gray-700">
                  Days Due
                </label>
                <input
                  name="days_due"
                  type="number"
                  value={vendorToEdit.days_due}
                  onChange={handleEditChange}
                  className="w-full rounded border px-2 py-1.5 text-sm"
                  required
                  title="Days due"
                  placeholder="Days due"
                />
              </div>
              <div className="mb-3">
                <label className="mb-1 block text-xs font-normal text-gray-700">
                  Percentage Due
                </label>
                <input
                  name="percentage_due"
                  type="number"
                  value={vendorToEdit.percentage_due}
                  onChange={handleEditChange}
                  className="w-full rounded border px-2 py-1.5 text-sm"
                  required
                  title="Percentage"
                  placeholder="Percentage"
                  min="0"
                  max="100"
                />
              </div>
              <div className="mb-3">
                <label className="mb-1 block text-xs font-normal text-gray-700">
                  Bank Name
                </label>
                <input
                  name="bank_name"
                  value={vendorToEdit.bank_name ?? ""}
                  onChange={handleEditChange}
                  className="w-full rounded border px-2 py-1.5 text-sm"
                  title="Bank name"
                  placeholder="Bank name"
                />
              </div>
              <div className="mb-3">
                <label className="mb-1 block text-xs font-normal text-gray-700">
                  Account Number
                </label>
                <input
                  name="account_number"
                  value={vendorToEdit.account_number ?? ""}
                  onChange={handleEditChange}
                  className="w-full rounded border px-2 py-1.5 text-sm"
                  title="Account number"
                  placeholder="Account number"
                />
              </div>
              <div className="mb-3">
                <label className="mb-1 block text-xs font-normal text-gray-700">
                  Network (optional)
                </label>
                <input
                  name="mobile_network"
                  value={vendorToEdit.mobile_network ?? ""}
                  onChange={handleEditChange}
                  className="w-full rounded border px-2 py-1.5 text-sm"
                  title="Network"
                  placeholder="Network"
                />
              </div>
              <div className="mb-3">
                <label className="mb-1 block text-xs font-normal text-gray-700">
                  Mobile Money Code (optional)
                </label>
                <input
                  name="mobile_code"
                  value={vendorToEdit.mobile_code ?? ""}
                  onChange={handleEditChange}
                  className="w-full rounded border px-2 py-1.5 text-sm"
                  title="Mobile code"
                  placeholder="Mobile code"
                />
              </div>
            </div>
            <div className="mt-3 flex justify-end gap-2">
              <button
                type="button"
                onClick={cancelEdit}
                className="rounded bg-gray-200 px-3 py-1.5 text-sm text-gray-800 hover:bg-gray-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded bg-primary px-3 py-1.5 text-sm text-white hover:bg-purple-950"
              >
                {updateVendorMutation.isPending ? (
                  <span className="flex items-center gap-2">
                    <Loader className="h-4 w-4 animate-spin" />
                  </span>
                ) : (
                  "Save"
                )}
              </button>
            </div>
          </form>
        </div>
      )}
      {/* Remove Confirmation Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40">
          <div className="w-full max-w-sm rounded-lg bg-white p-6 shadow-lg">
            <h2 className="mb-4 text-lg font-bold text-gray-900">
              Remove Vendor
            </h2>
            <p className="mb-6 text-gray-700">
              Are you sure you want to remove this vendor?
            </p>
            <div className="flex justify-end gap-2">
              <button
                onClick={cancelRemove}
                className="rounded bg-gray-200 px-4 py-2 text-gray-800 hover:bg-gray-300"
              >
                Cancel
              </button>
              <button
                onClick={confirmRemove}
                className="rounded bg-red-500 px-4 py-2 text-white hover:bg-red-600"
              >
                {deleteVendorMutation.isPending ? (
                  <span className="flex items-center gap-4">
                    <Loader className="animate-spin" />
                  </span>
                ) : (
                  "Remove"
                )}
              </button>
            </div>
          </div>
        </div>
      )}
      <table className="mt-2 h-auto w-full table-fixed bg-[#FFFFFF]">
        <thead>
          <tr className="border-b border-[#F2F2F2] text-[#000000]">
            <th className="w-8 bg-[#FFFFFF] px-2 py-4 text-left font-semibold md:w-1/12 md:px-4">
              <input
                type="checkbox"
                title="Select all vendors"
                className="h-3 w-3 md:h-4 md:w-4"
              />
            </th>
            <th className="bg-[#FFFFFF] px-2 py-2 text-left font-lato text-xs font-semibold md:px-0 md:py-0">
              Vendor ID
            </th>
            <th className="bg-[#FFFFFF] px-2 py-2 text-left font-lato text-xs font-semibold md:px-0 md:py-0">
              Payment Term
            </th>
            <th className="bg-[#FFFFFF] px-2 py-2 text-left font-lato text-xs font-semibold md:px-0 md:py-0">
              Name
            </th>
            <th className="bg-[#FFFFFF] px-2 py-2 text-left font-lato text-xs font-semibold md:px-0 md:py-0">
              Service
            </th>
            <th className="bg-[#FFFFFF] px-2 py-2 text-left font-lato text-xs font-semibold md:px-0 md:py-0">
              N of days
            </th>
            <th className="bg-[#FFFFFF] px-2 py-2 text-left font-lato text-xs font-semibold md:px-0 md:py-0">
              Due
            </th>
            <th className="bg-[#FFFFFF] px-2 py-2 text-left font-lato text-xs font-semibold md:px-0 md:py-0">
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="scrollbar-hide">
          {vendors.map(vendor => (
            <VendorTableRow
              key={vendor.vendor_id}
              vendor={vendor}
              handleEdit={handleEdit}
              handleRemove={handleRemove}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
};
