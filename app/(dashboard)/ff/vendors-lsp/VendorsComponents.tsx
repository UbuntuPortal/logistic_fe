"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { toast } from "sonner";
import { Loader, Edit, Trash2, Plus } from "lucide-react";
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

interface VendorActionPopupProps {
  isVisible: boolean;
  position: { top: number; left: number };
  vendor: Vendor;
  index: number;
  onEdit: (vendorId: string) => void;
  onRemove: (vendorId: string) => void;
  onClose: () => void;
}

const VendorActionPopup = ({
  isVisible,
  position,
  vendor,
  index,
  onEdit,
  onRemove,
  onClose,
}: VendorActionPopupProps) => {
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (!target.closest(".vendor-popup")) {
        onClose();
      }
    };

    if (isVisible) {
      document.addEventListener("click", handleClickOutside);
    }

    return () => {
      document.removeEventListener("click", handleClickOutside);
    };
  }, [isVisible, onClose]);

  if (!isVisible) return null;

  return (
    <div
      className="vendor-popup fixed z-50 bg-white border border-gray-200 rounded-lg shadow-lg p-2"
      style={{
        top: position.top,
        left: position.left,
        minWidth: "200px",
      }}
    >
      <div className="flex flex-col space-y-2">
        <button
          onClick={(e) => {
            e.stopPropagation();
            onRemove(String(vendor.id) || `vendor-${index}`);
            onClose();
          }}
          className="px-3 py-2 bg-red-500 hover:bg-red-600 text-white rounded text-xs font-medium transition-colors duration-200 flex items-center space-x-2"
          title="Remove Vendor"
        >
          <Trash2 size={14} />
          <span>Remove</span>
        </button>

        <Link
          href={`/ff/vendors-lsp/preview/${index + 1}`}
          className="px-3 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded text-xs font-medium transition-colors duration-200 flex items-center space-x-2"
          title="View Vendor"
          onClick={onClose}
        >
          <span>👁️</span>
          <span>View</span>
        </Link>

        <button
          onClick={(e) => {
            e.stopPropagation();
            onEdit(String(vendor.id) || `vendor-${index}`);
            onClose();
          }}
          className="px-3 py-2 bg-green-500 hover:bg-green-600 text-white rounded text-xs font-medium transition-colors duration-200 flex items-center space-x-2"
          title="Edit Vendor"
        >
          <Edit size={14} />
          <span>Edit</span>
        </button>
      </div>
    </div>
  );
};

interface VendorTableRowProps {
  vendor: Vendor;
  index: number;
  handleEdit: (vendorId: string) => void;
  handleRemove: (vendorId: string) => void;
  onShowPopup: (
    vendor: Vendor,
    index: number,
    position: { top: number; left: number }
  ) => void;
  onHidePopup: () => void;
}

const VendorTableRow = ({
  vendor,
  index,
  handleEdit,
  handleRemove,
  onShowPopup,
  onHidePopup,
}: VendorTableRowProps) => {
  const [hoverTimer, setHoverTimer] = useState<NodeJS.Timeout | null>(null);

  const handleMouseEnter = (e: React.MouseEvent) => {
    // Clear any existing timer
    if (hoverTimer) {
      clearTimeout(hoverTimer);
    }

    // Set a small delay before showing popup to prevent flickering
    const timer = setTimeout(() => {
      const rect = e.currentTarget.getBoundingClientRect();
      const position = {
        top: rect.top + window.scrollY,
        left: rect.right + 10,
      };
      onShowPopup(vendor, index, position);
    }, 300);

    setHoverTimer(timer);
  };

  const handleMouseLeave = () => {
    // Clear the timer if mouse leaves before popup shows
    if (hoverTimer) {
      clearTimeout(hoverTimer);
      setHoverTimer(null);
    }

    // Hide popup with a small delay to allow moving to popup
    setTimeout(() => {
      onHidePopup();
    }, 200);
  };

  return (
    <tr
      className="border-b border-[#F2F2F2] smallerText md:text-xs font-semibold md:font-bold font-poppins text-[#000000] scrollbar-hide hover:bg-gray-50 transition-colors duration-200"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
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
  const [popupState, setPopupState] = useState<{
    isVisible: boolean;
    vendor: Vendor | null;
    index: number;
    position: { top: number; left: number };
  }>({
    isVisible: false,
    vendor: null,
    index: -1,
    position: { top: 0, left: 0 },
  });

  const session = useSession();

  useEffect(() => {
    const fetchVendors = async () => {
      const token = session.data?.user?.accessToken;
      if (!token) {
        toast.error("Authentication required");
        setIsLoading(false);
        return;
      }

      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_LOGISTICS_BACKEND_API_URL}/api/vendors/vendors/create/`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        setVendors(data);
      } catch (error) {
        console.error("Failed to fetch vendors:", error);
        toast.error("Failed to load vendors");
      } finally {
        setIsLoading(false);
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

  const handleShowPopup = (
    vendor: Vendor,
    index: number,
    position: { top: number; left: number }
  ) => {
    setPopupState({
      isVisible: true,
      vendor,
      index,
      position,
    });
  };

  const handleHidePopup = () => {
    setPopupState((prev) => ({
      ...prev,
      isVisible: false,
    }));
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader className="animate-spin" />
      </div>
    );
  }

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
              onShowPopup={handleShowPopup}
              onHidePopup={handleHidePopup}
            />
          ))}
        </tbody>
      </table>

      {/* Popup Component */}
      {popupState.vendor && (
        <VendorActionPopup
          isVisible={popupState.isVisible}
          position={popupState.position}
          vendor={popupState.vendor}
          index={popupState.index}
          onEdit={handleEdit}
          onRemove={handleRemove}
          onClose={handleHidePopup}
        />
      )}
    </div>
  );
};
