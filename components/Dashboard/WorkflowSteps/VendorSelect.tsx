import React from "react";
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
}) => (
  <select
    name="logistics_service_provider"
    value={value}
    onChange={onChange}
    className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-200"
    required
  >
    <option value="" disabled>
      Select vendor
    </option>
    {vendors.length === 0 ? (
      <option value="default">Default Vendor</option>
    ) : (
      vendors.map(vendor => (
        <option key={vendor.id} value={vendor.id}>
          {vendor.name}
        </option>
      ))
    )}
  </select>
);
