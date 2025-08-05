"use client";

import Image from "next/image";
import { ShipmentData } from "../types";

interface ShipmentHeaderProps {
  shipmentData: ShipmentData;
}

export default function ShipmentHeader({ shipmentData }: ShipmentHeaderProps) {
  return (
    <div className="mt-16 flex-1 p-6">
      <div
        className="relative mb-6 w-full rounded-lg bg-[#C0DBFB5E] px-6 py-6 pt-10"
        style={{
          backgroundImage: "url('/shippingbgimg.svg')",
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="grid grid-cols-1 gap-16 md:grid-cols-2 lg:grid-cols-3">
          <div>
            <div className="mb-2 flex items-center gap-2">
              <Image src="/icons/map.svg" alt="" width={24} height={24} />
              <span className="font-medium text-[#464255]">ORIGIN PORT</span>
            </div>
            <div className="text-lg font-semibold text-[#1e1e1e]">
              {shipmentData.origin}
            </div>
          </div>

          <div>
            <div className="mb-2 flex items-center gap-2">
              <Image
                src="/icons/Destination.svg"
                alt=""
                width={24}
                height={24}
              />
              <span className="font-medium text-[#464255]">
                DESTINATION PORT
              </span>
            </div>
            <div className="text-lg font-semibold text-[#1e1e1e]">
              {shipmentData.destination}
            </div>
          </div>

          <div>
            <div className="mb-2 flex items-center gap-2">
              <Image src="/icons/shipper.svg" alt="" width={24} height={24} />
              <span className="font-medium text-[#464255]">SHIPPER</span>
            </div>
            <div className="text-lg font-semibold text-[#1e1e1e]">
              {shipmentData.shipper}
            </div>
          </div>

          <div>
            <div className="mb-2 flex items-center gap-2">
              <Image
                src="/icons/profile-sharing.svg"
                alt=""
                width={24}
                height={24}
              />
              <span className="font-medium text-[#464255]">CONSIGNEE</span>
            </div>
            <div className="text-lg font-semibold text-[#1e1e1e]">
              {shipmentData.consignee}
            </div>
          </div>

          <div>
            <div className="mb-2 flex items-center gap-2">
              <Image src="/icons/info.svg" alt="" width={24} height={24} />
              <span className="font-medium text-[#464255]">BOOKING DATE</span>
            </div>
            <div className="text-lg font-semibold text-[#1e1e1e]">
              {shipmentData.bookingDate}
            </div>
          </div>
        </div>

        {/* Network Diagram (simplified) */}
        <div className="absolute bottom-0 right-0 top-0 w-1/3 opacity-20">
          <div className="relative h-full w-full">
            {[...Array(10)].map((_, i) => (
              <div
                key={i}
                className="absolute rounded-full border border-[#8bc5e3] bg-white"
                style={{
                  width: `${Math.random() * 40 + 20}px`,
                  height: `${Math.random() * 40 + 20}px`,
                  top: `${Math.random() * 100}%`,
                  left: `${Math.random() * 100}%`,
                }}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
