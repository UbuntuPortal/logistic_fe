import { MapPin, Truck, Package, Calendar } from "lucide-react";
import { ShipmentData } from "../types";

interface ShipmentInfoProps {
  data: ShipmentData;
}

export function ShipmentInfo({ data }: ShipmentInfoProps) {
  return (
    <div className="relative mb-6 h-full rounded-lg bg-[#f2f5f3] p-6">
      {/* Background Network Graphic */}
      <div className="absolute right-0 top-0 h-full w-1/2 opacity-10">
        <div className="relative h-full w-full">
          <div className="absolute right-20 top-20 h-16 w-16 rounded-full border border-[#8bc5e3]"></div>
          <div className="absolute right-40 top-40 h-24 w-24 rounded-full border border-[#8bc5e3]"></div>
          <div className="absolute right-10 top-60 h-12 w-12 rounded-full border border-[#8bc5e3]"></div>
          <div className="absolute right-60 top-10 h-20 w-20 rounded-full border border-[#8bc5e3]"></div>
          <div className="right-30 absolute top-80 h-8 w-8 rounded-full border border-[#8bc5e3]"></div>
          <div className="top-30 right-50 absolute h-4 w-4 rounded-full bg-[#8bc5e3]"></div>
          <div className="top-50 absolute right-20 h-4 w-4 rounded-full bg-[#8bc5e3]"></div>
          <div className="top-70 absolute right-60 h-4 w-4 rounded-full bg-[#8bc5e3]"></div>
        </div>
      </div>

      <div className="mb-6 grid grid-cols-2 gap-6">
        <div>
          <div className="mb-1 flex items-center gap-2 text-sm text-[#969ba0]">
            <MapPin size={16} />
            <span>ORIGIN PORT</span>
          </div>
          <div className="text-lg font-semibold text-[#1e1e1e]">
            {data.origin}
          </div>
        </div>
        <div>
          <div className="mb-1 flex items-center gap-2 text-sm text-[#969ba0]">
            <MapPin size={16} />
            <span>DESTINATION PORT</span>
          </div>
          <div className="text-lg font-semibold text-[#1e1e1e]">
            {data.destination}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-6">
        <div>
          <div className="mb-1 flex items-center gap-2 text-sm text-[#969ba0]">
            <Truck size={16} />
            <span>SHIPPER</span>
          </div>
          <div className="text-lg font-semibold text-[#1e1e1e]">
            {data.shipper}
          </div>
        </div>
        <div>
          <div className="mb-1 flex items-center gap-2 text-sm text-[#969ba0]">
            <Calendar size={16} />
            <span>BOOKING DATE</span>
          </div>
          <div className="text-lg font-semibold text-[#1e1e1e]">
            {data.bookingDate}
          </div>
        </div>
      </div>

      <div className="mt-6">
        <div className="mb-1 flex items-center gap-2 text-sm text-[#969ba0]">
          <Package size={16} />
          <span>CONSIGNEE</span>
        </div>
        <div className="text-lg font-semibold text-[#1e1e1e]">
          {data.consignee}
        </div>
      </div>
    </div>
  );
}
