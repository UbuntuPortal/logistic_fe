"use client";

import { Card, CardContent } from "@/components/ui/card";
import { FileText, MapPin, Users } from "lucide-react";

const Request = () => {
  return (
    <div className="mt-28">
      <Card className="max-w-full min-h-screen mx-auto space-x-10 space-y-10 py-10 px-10">
        {/* Header */}
        <CardContent className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
          <h1 className="text-xl font-bold flex items-center">
            &lt; Request Details
          </h1>
          <div className="flex flex-col sm:flex-row gap-3">
            <button className="bg-[#060606] text-white px-6 py-2 rounded">
              Decline Request
            </button>
            <button className="bg-[#A5C4D4] text-white px-6 py-2 rounded">
              Accept Request
            </button>
          </div>
        </CardContent>

        {/* Export Type */}
        <div className="flex flex-col sm:flex-row mb-6">
          <div className="bg-white px-8 py-4 rounded-t-lg sm:rounded-l-lg sm:rounded-tr-none shadow-sm flex items-center">
            <span className="font-bold">Export</span>
          </div>
          <div className="bg-[#060606] text-white px-8 py-4 rounded-b-lg sm:rounded-r-lg sm:rounded-bl-none shadow-sm">
            <span className="font-medium uppercase">Sea Freight LCL</span>
          </div>
        </div>

        {/* Shipping Details */}
        <div className=" max-w-7xl grid grid-cols-1 bg-[#8BC5E326] rounded-3xl p-10 sm:grid-cols-2 gap-8 mb-10">
          <div className="flex items-start gap-3">
            <MapPin className="w-6 h-6 mt-1" />
            <div>
              <div className="uppercase text-sm font-medium text-gray-600">
                Origin Port
              </div>
              <div className="text-xl font-bold">Kaduna, Nigeria</div>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <MapPin className="w-6 h-6 mt-1" />
            <div>
              <div className="uppercase text-sm font-medium text-gray-600">
                Destination Port
              </div>
              <div className="text-xl font-bold">Marrakech, Morocco</div>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Users className="w-6 h-6 mt-1" />
            <div>
              <div className="text-sm font-medium text-gray-600">Shipper</div>
              <div className="text-xl font-bold">Lorri Export</div>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <FileText className="w-6 h-6 mt-1" />
            <div>
              <div className="text-sm font-medium text-gray-600">Consignee</div>
              <div className="text-xl font-bold">Berneld Import</div>
            </div>
          </div>
        </div>

        {/* Commodity Details */}
        <div>
          <div className="flex items-center gap-3 mb-6">
            <FileText className="w-6 h-6" />
            <span className="font-bold text-lg">Commodity Details</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <div>
              <div className="text-[19px] text-[#000000] mb-1">
                Commercial/Package Name
              </div>
              <div className="text-[23px] font-bold">Cashew Nuts</div>
            </div>
            <div>
              <div className="text-[19px] text-[#000000] mb-1">
                Package Type
              </div>
              <div className="text-[23px] font-bold">Pallets</div>
            </div>
            <div>
              <div className="text-[19px] text-[#000000] mb-1">
                Package Weight (NET)
              </div>
              <div className="text-[23px] font-bold">25.000 kg</div>
            </div>
            <div>
              <div className="text-[19px] text-[#000000] mb-1">
                Package Weight (GROSS)
              </div>
              <div className="text-[23px] font-bold">25.200 kg</div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <div>
              <div className="text-[19px] text-[#000000] mb-1">Cargo Value</div>
              <div className="text-[23px] font-bold">45.00 USD</div>
            </div>
            <div></div>
            <div>
              <div className="text-[19px] text-[#000000] mb-1">
                Package Weight (NET)
              </div>
              <div className="text-[23px] font-bold">25.000 kg</div>
            </div>
            <div>
              <div className="text-[19px] text-[#000000] mb-1">
                Package Weight (GROSS)
              </div>
              <div className="text-[23px] font-bold">25.200 kg</div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div>
              <div className="text-[19px] text-[#000000] mb-1">
                Commercial/Package Name
              </div>
              <div className="text-[23px] font-bold">Cashew Nuts</div>
            </div>
            <div>
              <div className="text-[19px] text-[#000000] mb-1">
                Package Type
              </div>
              <div className="text-[23px] font-bold">Pallets</div>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default Request;
