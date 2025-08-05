"use client";

import Image from "next/image";

export default function ShipmentOverview() {
  return (
    <div className="grid grid-cols-3 gap-8">
      <div className="col-span-2">
        <div className="mb-6">
          <div className="mb-4 flex items-center gap-2">
            <Image src="/icons/info.svg" alt="" width={20} height={20} />
            <h3 className="text-lg text-[#000000]">Commodity Info</h3>
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div>
              <p className="mb-2 text-[#000000]">Commodity/Package Name</p>
              <p className="text-xl font-semibold">Bag of beans</p>
            </div>
            <div>
              <p className="mb-2 text-[#000000]">Package Type</p>
              <p className="text-xl font-semibold">Sack</p>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-6">
            <div>
              <p className="mb-2 text-[#000000]">Package Weight in NET</p>
              <p className="text-xl font-semibold">12 Tons</p>
            </div>
            <div>
              <p className="mb-2 text-[#000000]">Package Weight in Gross</p>
              <p className="text-xl font-semibold">12 Tons</p>
            </div>
          </div>
        </div>

        <div>
          <div className="mb-4 flex items-center gap-2">
            <Image src="/icons/info.svg" alt="" width={20} height={20} />
            <h3 className="text-lg text-[#000000]">Cargo Info</h3>
          </div>

          <div>
            <p className="mb-2 text-[#000000]">Cargo Value</p>
            <p className="text-xl font-semibold">$24,000.02</p>
          </div>
        </div>
      </div>

      <div className="rounded-lg bg-[#C0DBFB5E] p-6">
        <h3 className="mb-6 text-lg font-bold text-[#1e1e1e]">
          Logistics Steps
        </h3>

        <div className="relative">
          {/* Timeline line */}
          <div className="absolute bottom-0 left-[15px] top-[24px] w-[2px] bg-[#d0d6de]"></div>

          {/* Timeline items */}
          <div className="space-y-8">
            <div className="flex gap-4">
              <div className="relative z-10">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#c0dbfb]">
                  <div className="h-3 w-3 rounded-full bg-[#4299ff]"></div>
                </div>
              </div>
              <div>
                <h4 className="font-semibold text-[#1e1e1e]">
                  Logistics Step Name
                </h4>
                <p className="text-sm text-[#969ba0]">Step Description</p>
              </div>
              <div className="ml-auto">
                <div className="h-6 w-6 rounded-full bg-[#81d17c]"></div>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="relative z-10">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#c0dbfb]">
                  <div className="h-3 w-3 rounded-full bg-[#4299ff]"></div>
                </div>
              </div>
              <div>
                <h4 className="font-semibold text-[#1e1e1e]">
                  Logistics Step Name
                </h4>
                <p className="text-sm text-[#969ba0]">Step Description</p>
              </div>
              <div className="ml-auto">
                <p className="text-sm text-[#969ba0]">12:23 hrs</p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="relative z-10">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#c0dbfb]">
                  <div className="h-3 w-3 rounded-full bg-[#4299ff]"></div>
                </div>
              </div>
              <div>
                <h4 className="font-semibold text-[#1e1e1e]">
                  Logistics Step Name
                </h4>
                <p className="text-sm text-[#969ba0]">Step Description</p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="relative z-10">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#c0dbfb]">
                  <div className="h-3 w-3 rounded-full bg-[#4299ff]"></div>
                </div>
              </div>
              <div>
                <h4 className="font-semibold text-[#1e1e1e]">
                  Logistics Step Name
                </h4>
                <p className="text-sm text-[#969ba0]">11:25 AM</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
