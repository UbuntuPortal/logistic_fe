"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { toast } from "sonner";
import { Loader, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

interface Vendor {
  id: number;
  name: string;
  email: string;
  payment_timing: string;
  days_due: string;
  percentage_due: string;
  payment_method: string;
  date_created: string;
  service_ids: number[];
}

interface VendorTableRowProps {
  vendor: Vendor;
  index: number;
  handleEdit: (vendorId: string) => void;
  handleRemove: (vendorId: string) => void;
}

const VendorTableRow = ({
  vendor,
  index,
  handleEdit,
  handleRemove,
}: VendorTableRowProps) => {
  const handleRowClick = (e: React.MouseEvent) => {
    // Don't navigate if clicking on checkbox
    if ((e.target as HTMLElement).closest('input[type="checkbox"]')) {
      return;
    }

    // Navigate to preview page
    window.location.href = `/ff/vendors-lsp/preview/${index + 1}`;
  };

  return (
    <tr
      className="border-b border-[#F2F2F2] smallerText md:text-xs font-semibold md:font-bold font-poppins text-[#000000] scrollbar-hide hover:bg-gray-50 transition-colors duration-200 cursor-pointer"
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
      <td className="text-left py-4 bg-[#FFFFFF] text-primary">#AHGA68</td>
      <td className="text-left px-2 md:px-0 py-4 bg-[#FFFFFF]">
        {vendor.payment_timing === "AFTER" ? "After Service" : "Before Service"}
      </td>
      <td className="text-left px-2 md:px-0 py-4 bg-[#FFFFFF]">
        {vendor.name}
      </td>
      <td className="text-left px-2 md:px-0 py-4 bg-[#FFFFFF]">Port-To-Port</td>
      <td className="text-left px-2 md:px-0 py-4 bg-[#FFFFFF]">
        {vendor.days_due}
      </td>
      <td className="text-left px-2 md:px-0 py-4 bg-[#FFFFFF]">
        {Math.min(Math.round(Number(vendor.percentage_due)))}%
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

  const handleEdit = (vendorId: string) => {
    console.log(`Editing vendor ${vendorId}`);
    // Example: router.push(`/vendors/edit/${vendorId}`);
  };

  const handleRemove = async (vendorId: string) => {
    console.log(`Removing vendor ${vendorId}`);
    if (window.confirm("Are you sure you want to remove this vendor?")) {
      // API call to remove vendor
      // setVendors(vendors.filter(vendor => vendor.id !== vendorId));
    }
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
      <table className="table-fixed h-auto w-full mt-2 bg-[#FFFFFF]">
        <thead>
          <tr className="border-b border-[#F2F2F2] text-[#000000]">
            <th className="text-left px-2 md:px-4 py-4 font-semibold w-8 md:w-1/12 bg-[#FFFFFF]">
              <input
                type="checkbox"
                title="Select"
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
          </tr>
        </thead>
        <tbody className="scrollbar-hide">
          {vendors.map((vendor, index) => (
            <VendorTableRow
              key={vendor.id || index}
              vendor={vendor}
              index={index}
              handleEdit={handleEdit}
              handleRemove={handleRemove}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
};
