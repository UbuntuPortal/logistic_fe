"use client";

import { Card } from "@/components/ui/card";
import Image from "next/image";
import Background from "../assets/icons/bg-vector.svg";
import Consignee from "../assets/icons/consignee-icon.svg";
import Destination from "../assets/icons/destination-port.svg";
import OriginPort from "../assets/icons/origin-port.svg";
import Shiper from "../assets/icons/shiper-icon.svg";
import { Truck } from "lucide-react";

const Shipments = () => {
  return (
    <div className="mt-16">
      <Card className="max-w-full min-h-screen mx-auto space-x-10 space-y-10 py-10 px-10">
        {/* Shipping Details */}
        <div className="w-full grid grid-cols-2 bg-[#8BC5E326] relative rounded-3xl p-10 sm:grid-cols-3 gap-8 mb-10">
          <div className="absolute right-0 top-1 bottom-1 w-1/3">
            <Image src={Background} alt="Background Side Image" />
          </div>
          {/* Origin Port */}
          <div className="flex p-5 items-center gap-3">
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
          <div className="flex p-5 items-center gap-3">
            <Image
              src={Destination}
              alt="Destination Port Icon"
              className="w-10 h-10 mt-1"
            />
            <div>
              <div className="uppercase text-[19px] font-[600] text-[#000000]">
                Destination Port
              </div>
              <div className="text-[23px] font-[800]">Marrakech, Morocco</div>
            </div>
          </div>

          <div className="flex p-5 items-center gap-3">
            <Truck />
            <div>
              <div className="uppercase text-[19px] font-[600] text-[#000000]">
                Shipper
              </div>
              <div className="text-[23px] font-[800]">Ubuntu Shipping LLC</div>
            </div>
          </div>

          <div className="flex p-5 items-center gap-3">
            <Image
              src={Shiper}
              alt="Shiper Details icon"
              className="w-10 h-10 mt-1"
            />
            <div>
              <div className="text-[19px] uppercase font-medium text-[#000000]">
                Consignee
              </div>
              <div className="text-[23px] text-[#000000] font-bold">
                Afiim Shippers
              </div>
            </div>
          </div>
          <div className="flex p-5 items-center gap-3">
            <Image
              src={Consignee}
              alt="Consignee Icon"
              className="w-10 h-10 mt-1"
            />
            <div>
              <div className="text-[19px] uppercase font-medium text-[#000000]">
                Booking Date
              </div>
              <div className="text-[23px] text-[#000000] font-bold">
                Feb 3, 2025
              </div>
            </div>
          </div>
        </div>

        {/* Invoice Details */}
        <div className="grid grid-cols-2">
          <div className="grid">
            <ul className="flex gap-4">
              <li>Shipment Overview</li>
              <li>Vendor Payments</li>
              <li>Invoices</li>
              <li>Documents</li>
            </ul>

            <div className="flex items-center gap-3 mb-6">
              <Image
                src={Consignee}
                alt="Commodity Details Icon"
                className="w-10 h-10"
              />
              <span className="font-[600] text-[#000000] text-[19px]">
                Invoice Info
              </span>
              <hr />
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default Shipments;
