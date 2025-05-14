"use client";

import { Card, CardContent } from "@/components/ui/card";
import Image from "next/image";
import Background from "../assets/icons/bg-vector.svg";
import Consignee from "../assets/icons/consignee-icon.svg";
import Destination from "../assets/icons/destination-port.svg";
import OriginPort from "../assets/icons/origin-port.svg";
import Shiper from "../assets/icons/shiper-icon.svg";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

const Request = () => {
  return (
    <div className="mt-16">
      <Card className="w-full min-h-screen mx-auto  space-y-10 py-10 px-10">
        {/* Header */}
        <CardContent className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
          <h1 className="text-xl font-bold flex items-center">
            &lt; Request Details
          </h1>
          <div className="flex flex-col sm:flex-row gap-3">
            <button className="bg-[#060606] text-[#FFFFFF] text-[10px] font-[700]  px-6 py-2 rounded">
              Decline Request
            </button>
            <Dialog>
              <DialogTrigger className="bg-[#A5C4D4] text-[#FFFFFF] text-[10px] font-[700] p-4 rounded">
                Accept Request
              </DialogTrigger>
              <DialogContent>
                <DialogHeader className="items-center">
                  <DialogTitle className="text-[32px] text-black">
                    Apply a Workflow
                  </DialogTitle>
                  <DialogDescription className="text-base text-black">
                    Apply a workflow to this shipment
                  </DialogDescription>
                </DialogHeader>

                <DialogTrigger className="bg-[#A5C4D4] uppercase text-[#FFFFFF] text-[14px] font-[700] p-4 rounded">
                  Yes, Apply workflow
                </DialogTrigger>
                <DialogTrigger className="uppercase text-[#A5C4D4] text-[14px] font-[700] p-4 rounded">
                  No, I&apos;ll do this later
                </DialogTrigger>
              </DialogContent>
            </Dialog>
          </div>
        </CardContent>

        {/* Export Type */}
        <div className="flex flex-col gap-3 sm:flex-row mb-6">
          <div className="bg-white px-8 py-4 rounded-t-lg sm:rounded-l-lg sm:rounded-tr-none shadow-sm flex items-center">
            <span className="text-[20px] font-[800]">Export</span>
          </div>
          <div className="bg-[#060606] text-[#A5C4D4] text-[20px] px-8 py-4 rounded-lg sm:rounded-lg sm:rounded-bl-none shadow-sm">
            <span className="font-medium uppercase">Sea Freight LCL</span>
          </div>
        </div>

        {/* Shipping Details */}
        <div className="w-full items-center grid grid-cols-1 bg-[#8BC5E326] relative rounded-3xl p-14 sm:grid-cols-2 gap-8 mb-10">
          <div className="absolute right-0 top-1/2 opacity-50 translate-y-[-50%] lg:opacity-100 lg:translate-y-0 lg:-top-14 w-full  lg:w-1/4">
            <Image src={Background} alt="Background Side Image" />
          </div>
          {/* Origin Port */}
          <div className="flex items-start gap-3">
            <Image
              src={OriginPort}
              alt="Origin Port Icon"
              className="w-10 h-10 mt-1"
            />
            <div>
              <div className="uppercase text-[19px] font-[600] text-[#000000]">
                Origin Port
              </div>
              <div className="text-[23px] font-[800]">Kaduna, Nigeria</div>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Image
              src={Destination}
              alt="Destination Port Icon"
              className="w-10 h-10 mt-1"
            />
            <div>
              <div className="uppercase text-[19px] font-[600] text-[#000000">
                Destination Port
              </div>
              <div className="text-[23px] font-[800]">Marrakech, Morocco</div>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Image
              src={Shiper}
              alt="Shiper Details icon"
              className="w-10 h-10 mt-1"
            />
            <div>
              <div className="text-[19px] font-medium text-[#000000]">
                Shipper
              </div>
              <div className="text-[23px] uppercase text-[#000000] font-bold">
                Lorri Export
              </div>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Image
              src={Consignee}
              alt="Consignee Icon"
              className="w-10 h-10 mt-1"
            />
            <div>
              <div className="text-[19px] font-medium text-[#000000]">
                Consignee
              </div>
              <div className="text-[23px] uppercase text-[#000000] font-bold">
                Berneld Import
              </div>
            </div>
          </div>
        </div>

        {/* Commodity Details */}
        <div>
          <div className="flex items-center gap-3 mb-6">
            <Image
              src={Consignee}
              alt="Commodity Details Icon"
              className="w-10 h-10"
            />
            <span className="font-[600] text-[#000000] text-[19px]">
              Commodity Details
            </span>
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
