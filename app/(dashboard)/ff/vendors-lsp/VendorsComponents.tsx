"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { toast } from "sonner";
import { Loader, Plus, EditIcon, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";

interface Vendor {
  vendor_id: string;
  name: string;
  email: string;
  payment_timing: string;
  days_due: string;
  percentage_due: string;
  payment_method: string;
  date_created: string;
  service_ids: number[];
  services: Array<{ id: string; name: string }>;
  country?: string;
  bank_name?: string;
  account_number?: string;
  mobile_network?: string;
  mobile_code?: string;
}

interface VendorTableRowProps {
  vendor: Vendor;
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
      className="border-b border-[#F2F2F2] smallerText md:text-xs font-semibold md:font-bold font-poppins text-[#000000] scrollbar-hide hover:bg-primary transition-colors duration-200 cursor-pointer"
      onClick={handleRowClick}
    >
      <td className="text-left px-2 md:px-4 py-4 w-8 md:w-1/12 bg-[#FFFFFF]">
        <input
          type="checkbox"
          id="select"
          title="Select all"
          className="w-3 h-3 md:w-4 md:h-4"
        />
      </td>
      <td className="text-left py-4 bg-[#FFFFFF] text-primary uppercase">
        #{vendor.vendor_id.substring(0, 8)}
      </td>
      <td className="text-left px-2 md:px-0 py-4 bg-[#FFFFFF]">
        {vendor.payment_timing === "AFTER" ? "After Service" : "Before Service"}
      </td>
      <td className="text-left px-2 md:px-0 py-4 bg-[#FFFFFF]">
        {vendor.name}
      </td>
      <td className="text-left px-2 md:px-0 py-4 bg-[#FFFFFF]">
        {vendor.services[0]?.name}
      </td>
      <td className="text-left px-2 md:px-0 py-4 bg-[#FFFFFF]">
        {vendor.days_due}
      </td>
      <td className="text-left px-2 md:px-0 py-4 bg-[#FFFFFF]">
        {Math.min(Math.round(Number(vendor.percentage_due)))}%
      </td>
      <td className="text-left px-2 md:px-0 py-4 bg-[#FFFFFF]">
        <div className="flex items-center space-x-2">
          <Button
            variant="outline"
            size="icon"
            onClick={() => handleEdit(vendor.vendor_id)}
          >
            <span className="sr-only">Edit</span>
            <EditIcon className="h-4 w-4" />
          </Button>
          <Button
            variant="destructive"
            size="icon"
            onClick={() => handleRemove(vendor.vendor_id)}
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
      className="text-xs float-right bg-primary hover:bg-purple-950 text-white rounded-md px-4 py-6"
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
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div>
          <label className="block text-xs font-normal mb-2 text-gray-700">
            Name
          </label>
          <input
            type="text"
            placeholder="Enter Name"
            className="w-full px-4 text-xs py-3 mt-1 border rounded-xs focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-xs font-normal mb-2 text-gray-700">
            ID
          </label>
          <input
            type="text"
            placeholder="Enter ID"
            className="w-full px-4 text-xs py-3 mt-1 border rounded-xs focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-xs font-normal mb-2 text-gray-700">
            Service
          </label>
          <input
            type="text"
            placeholder="Service"
            className="w-full px-4 text-xs py-3 mt-1 border rounded-xs focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-xs font-normal mb-2 text-gray-700">
            Payment Term
          </label>
          <input
            type="text"
            placeholder="Payment Term"
            className="w-full px-4 text-xs py-3 mt-1 border rounded-xs focus:outline-none"
          />
        </div>
      </div>
    </form>
  );
};

export const VendorTable = () => {
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [hasInitialized, setHasInitialized] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [vendorToRemove, setVendorToRemove] = useState<string | null>(null);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [vendorToEdit, setVendorToEdit] = useState<Vendor | null>(null);
  const [isEditLoading, setIsEditLoading] = useState(false);
  const [isRemoveLoading, setIsRemoveLoading] = useState(false);
  const session = useSession();

  useEffect(() => {
    const fetchVendors = async () => {
      const token = session.data?.user?.accessToken;
      if (!token) {
        toast.error("Authentication required");
        setIsLoading(false);
        setHasInitialized(true);
        return;
      }

      try {
        setError(null); // Clear any previous errors
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_LOGISTICS_BACKEND_API_URL}/api/vendors/vendors/create/`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (!response.ok) {
          throw new Error(
            `Failed to fetch vendors: ${response.status} ${response.statusText}`
          );
        }

        const data = await response.json();
        setVendors(data);
      } catch (error) {
        console.error("Failed to fetch vendors:", error);
        setError(
          error instanceof Error ? error.message : "Failed to load vendors"
        );
        toast.error("Failed to load vendors");
      } finally {
        setIsLoading(false);
        setHasInitialized(true);
      }
    };

    fetchVendors();
  }, [session.data?.user?.accessToken]);

  const handleEdit = (id: string) => {
    const vendor = vendors.find((v) => v.vendor_id === id);
    if (vendor) {
      setVendorToEdit(vendor);
      setEditModalOpen(true);
    }
  };

  const handleRemove = (id: string) => {
    setVendorToRemove(id);
    setModalOpen(true);
  };

  const confirmRemove = async () => {
    if (vendorToRemove === null) return;
    setIsRemoveLoading(true);
    try {
      const token = session.data?.user?.accessToken;
      if (!token) {
        toast.error("Authentication required");
        setModalOpen(false);
        return;
      }
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_LOGISTICS_BACKEND_API_URL}/api/vendors/vendors/create/${vendorToRemove}/`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );
      if (!response.ok) {
        throw new Error(
          `Failed to remove vendor: ${response.status} ${response.statusText}`
        );
      }
      setVendors((prev) =>
        prev.filter((vendor) => vendor.vendor_id !== vendorToRemove)
      );
      toast.success("Vendor removed successfully");
    } catch (error) {
      console.error("Failed to remove vendor:", error);
      toast.error(
        error instanceof Error ? error.message : "Failed to remove vendor"
      );
    } finally {
      setModalOpen(false);
      setIsRemoveLoading(false);
      setVendorToRemove(null);
    }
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

    setIsEditLoading(true);

    try {
      const token = session.data?.user?.accessToken;
      if (!token) {
        toast.error("Authentication required");
        setEditModalOpen(false);
        return;
      }

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_LOGISTICS_BACKEND_API_URL}/api/vendors/vendors/create/${vendorToEdit.vendor_id}/`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(vendorToEdit),
        }
      );

      if (!response.ok) {
        throw new Error(
          `Failed to update vendor: ${response.status} ${response.statusText}`
        );
      }

      // Update local state
      setVendors((prev) =>
        prev.map((v) =>
          v.vendor_id === vendorToEdit.vendor_id ? vendorToEdit : v
        )
      );
      toast.success("Vendor updated successfully");
    } catch (error) {
      console.error("Failed to update vendor:", error);
      toast.error(
        error instanceof Error ? error.message : "Failed to update vendor"
      );
    } finally {
      setIsEditLoading(false);
      setEditModalOpen(false);
      setVendorToEdit(null);
    }
  };

  const cancelEdit = () => {
    setEditModalOpen(false);
    setVendorToEdit(null);
  };

  const handleRetry = () => {
    setIsLoading(true);
    setError(null);
    setHasInitialized(false);
    // Trigger re-fetch by updating a dependency or calling fetchVendors directly
    window.location.reload();
  };

  // Show loading state during initial fetch or when not initialized
  if (isLoading || !hasInitialized) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader className="animate-spin" />
      </div>
    );
  }

  // Show error state if there was an error fetching data
  if (error) {
    return (
      <div className="flex flex-col justify-center items-center h-64 text-gray-500 text-lg font-semibold gap-4">
        <div className="text-red-500 text-center">
          <p className="text-xl mb-2">⚠️ Failed to load vendors</p>
          <p className="text-sm font-normal">{error}</p>
        </div>
        <button
          onClick={handleRetry}
          className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-md text-sm font-medium transition-colors duration-200"
        >
          Try Again
        </button>
      </div>
    );
  }

  // Only show empty state if successfully fetched but no data
  if (vendors.length === 0) {
    return (
      <div className="flex flex-col justify-center items-center h-64 text-gray-500 text-lg font-semibold gap-4">
        <span>
          No vendors have been added yet. Get started by adding your first
          vendor!
        </span>
        <VendorsButton />
      </div>
    );
  }

  return (
    <div className="mt-8 relative">
      {/* Edit Vendor Modal */}
      {editModalOpen && vendorToEdit && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40">
          <form
            className="bg-white rounded-lg shadow-lg p-4 w-full max-w-3xl absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2"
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
            <h2 className="text-base font-bold mb-3 text-gray-900 pr-8">
              Edit Vendor
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="mb-3">
                <label className="block text-xs font-normal mb-1 text-gray-700">
                  Name
                </label>
                <input
                  name="name"
                  value={vendorToEdit.name}
                  onChange={handleEditChange}
                  className="w-full px-2 py-1.5 text-sm border rounded"
                  required
                  title="Enter name"
                  placeholder="Enter name"
                />
              </div>
              <div className="mb-3">
                <label className="block text-xs font-normal mb-1 text-gray-700">
                  Email
                </label>
                <input
                  name="email"
                  value={vendorToEdit.email}
                  onChange={handleEditChange}
                  className="w-full px-2 py-1.5 text-sm border rounded"
                  required
                  title="Enter email"
                  placeholder="Enter email"
                />
              </div>
              <div className="mb-3">
                <label className="block text-xs font-normal mb-1 text-gray-700">
                  Payment Timing
                </label>
                <select
                  name="payment_timing"
                  value={vendorToEdit.payment_timing}
                  onChange={handleEditChange}
                  className="w-full px-2 py-1.5 text-sm border rounded"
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
                <label className="block text-xs font-normal mb-1 text-gray-700">
                  Payment Method
                </label>
                <select
                  name="payment_method"
                  value={vendorToEdit.payment_method}
                  onChange={handleEditChange}
                  className="w-full px-2 py-1.5 text-sm border rounded"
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
                <label className="block text-xs font-normal mb-1 text-gray-700">
                  Days Due
                </label>
                <input
                  name="days_due"
                  type="number"
                  value={vendorToEdit.days_due}
                  onChange={handleEditChange}
                  className="w-full px-2 py-1.5 text-sm border rounded"
                  required
                  title="Days due"
                  placeholder="Days due"
                />
              </div>
              <div className="mb-3">
                <label className="block text-xs font-normal mb-1 text-gray-700">
                  Percentage Due
                </label>
                <input
                  name="percentage_due"
                  type="number"
                  value={vendorToEdit.percentage_due}
                  onChange={handleEditChange}
                  className="w-full px-2 py-1.5 text-sm border rounded"
                  required
                  title="Percentage"
                  placeholder="Percentage"
                  min="0"
                  max="100"
                />
              </div>
              <div className="mb-3">
                <label className="block text-xs font-normal mb-1 text-gray-700">
                  Bank Name
                </label>
                <input
                  name="bank_name"
                  value={vendorToEdit.bank_name ?? ""}
                  onChange={handleEditChange}
                  className="w-full px-2 py-1.5 text-sm border rounded"
                  title="Bank name"
                  placeholder="Bank name"
                />
              </div>
              <div className="mb-3">
                <label className="block text-xs font-normal mb-1 text-gray-700">
                  Account Number
                </label>
                <input
                  name="account_number"
                  value={vendorToEdit.account_number ?? ""}
                  onChange={handleEditChange}
                  className="w-full px-2 py-1.5 text-sm border rounded"
                  title="Account number"
                  placeholder="Account number"
                />
              </div>
              <div className="mb-3">
                <label className="block text-xs font-normal mb-1 text-gray-700">
                  Network (optional)
                </label>
                <input
                  name="mobile_network"
                  value={vendorToEdit.mobile_network ?? ""}
                  onChange={handleEditChange}
                  className="w-full px-2 py-1.5 text-sm border rounded"
                  title="Network"
                  placeholder="Network"
                />
              </div>
              <div className="mb-3">
                <label className="block text-xs font-normal mb-1 text-gray-700">
                  Mobile Money Code (optional)
                </label>
                <input
                  name="mobile_code"
                  value={vendorToEdit.mobile_code ?? ""}
                  onChange={handleEditChange}
                  className="w-full px-2 py-1.5 text-sm border rounded"
                  title="Mobile code"
                  placeholder="Mobile code"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 mt-3">
              <button
                type="button"
                onClick={cancelEdit}
                className="px-3 py-1.5 text-sm rounded bg-gray-200 text-gray-800 hover:bg-gray-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-3 py-1.5 text-sm rounded bg-primary text-white hover:bg-purple-950"
              >
                {isEditLoading ? (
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
          <div className="bg-white rounded-lg shadow-lg p-6 w-full max-w-sm">
            <h2 className="text-lg font-bold mb-4 text-gray-900">
              Remove Vendor
            </h2>
            <p className="mb-6 text-gray-700">
              Are you sure you want to remove this vendor?
            </p>
            <div className="flex justify-end gap-2">
              <button
                onClick={cancelRemove}
                className="px-4 py-2 rounded bg-gray-200 text-gray-800 hover:bg-gray-300"
              >
                Cancel
              </button>
              <button
                onClick={confirmRemove}
                className="px-4 py-2 rounded bg-red-500 text-white hover:bg-red-600"
              >
                {isRemoveLoading ? (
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
      <table className="table-fixed h-auto w-full mt-2 bg-[#FFFFFF]">
        <thead>
          <tr className="border-b border-[#F2F2F2] text-[#000000]">
            <th className="text-left px-2 md:px-4 py-4 font-semibold w-8 md:w-1/12 bg-[#FFFFFF]">
              <input
                type="checkbox"
                title="Select all vendors"
                className="w-3 h-3 md:w-4 md:h-4"
              />
            </th>
            <th className="font-lato text-left py-2 px-2 md:py-0 md:px-0 font-semibold text-xs bg-[#FFFFFF]">
              Vendor ID
            </th>
            <th className="font-lato text-left py-2 px-2 md:py-0 md:px-0 font-semibold text-xs bg-[#FFFFFF]">
              Payment Term
            </th>
            <th className="font-lato text-left py-2 px-2 md:py-0 md:px-0 font-semibold text-xs bg-[#FFFFFF]">
              Name
            </th>
            <th className="font-lato text-left py-2 px-2 md:py-0 md:px-0 font-semibold text-xs bg-[#FFFFFF]">
              Service
            </th>
            <th className="font-lato text-left py-2 px-2 md:py-0 md:px-0 font-semibold text-xs bg-[#FFFFFF]">
              N of days
            </th>
            <th className="font-lato text-left py-2 px-2 md:py-0 md:px-0 font-semibold text-xs bg-[#FFFFFF]">
              Due
            </th>
            <th className="font-lato text-left py-2 px-2 md:py-0 md:px-0 font-semibold text-xs bg-[#FFFFFF]">
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="scrollbar-hide">
          {vendors.map((vendor) => (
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
