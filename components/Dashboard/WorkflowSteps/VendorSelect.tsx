import React from "react";
import { useRouter } from "next/navigation";
import { FaTruck } from "react-icons/fa";
import { Vendor } from "./types";

interface VendorSelectProps {
  value: string;
  onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  vendors: Vendor[];
}

export const VendorSelect: React.FC<VendorSelectProps> = ({
  value,
  onChange,
  vendors,
}) => {
  const router = useRouter();

  if (vendors.length === 0) {
    return (
      <div className="flex items-center justify-center gap-2 rounded-md border border-primary/50 bg-primary/10 p-2">
        <FaTruck className="h-4 w-4 text-primary" />
        <p className="text-xs text-primary">No vendors available</p>
        <button
          type="button"
          onClick={() => router.push("/ff/vendors/create")}
          className="rounded bg-primary px-2 py-1 text-xs text-white hover:bg-primary/90 focus:outline-none focus:ring-1 focus:ring-blue-500"
        >
          Create
        </button>
      </div>
    );
  }

  return (
    <select
      name="logistics_service_provider"
      value={value}
      onChange={onChange}
      className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-primary/50 focus:outline-none focus:ring-2 focus:ring-blue-200"
      required
    >
      <option key="select-vendor" value="" disabled>
        Select vendor
      </option>
      {vendors.map(vendor => (
        <option key={vendor.id} value={vendor.id}>
          {vendor.name}
        </option>
      ))}
    </select>
  );
};
