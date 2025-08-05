"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import Image from "next/image";
import Background from "../assets/icons/bg-vector.svg";
import Consignee from "../assets/icons/consignee-icon.svg";
import Destination from "../assets/icons/destination-port.svg";
import OriginPort from "../assets/icons/origin-port.svg";
import Shiper from "../assets/icons/shiper-icon.svg";
import { Truck } from "lucide-react";

const Shipments = () => {
  interface FlowItems {
    name: string;
    time: string;
  }

  const flow: FlowItems[] = [
    { name: "Request Received ", time: "08:00 AM" },
    { name: "Request Accepted", time: "10:50 AM" },
    { name: "Workflow Applied ", time: "06:50 AM" },
    { name: "Quote Sent to BCO", time: "11:25 AM" },
    { name: "Review Quote Received from BCO", time: "03:50 PM" },
  ];
  return (
    <div className="mt-16">
      <Card className="mx-auto min-h-screen w-full space-x-10 space-y-10 px-10 py-10">
        {/* Shipping Details */}
        <div className="relative mb-10 grid w-full grid-cols-2 gap-8 rounded-3xl bg-[#8BC5E326] p-10 sm:grid-cols-3">
          <div className="absolute right-0 top-1/2 w-full translate-y-[-50%] opacity-50 lg:-top-14 lg:w-1/4 lg:translate-y-0 lg:opacity-100">
            <Image src={Background} alt="Background Side Image" />
          </div>

          {/* Origin Port */}
          <div className="flex items-center gap-3 p-5">
            <Image
              src={OriginPort}
              alt="Origin Port Icon"
              className="mt-1 h-10 w-10"
            />
            <div>
              <div className="text-[19px] font-[600] uppercase text-[#000000]">
                Origin Port
              </div>
              <div className="text-[23px] font-[800]">Kaduna, Nigeria</div>
            </div>
          </div>
          <div className="flex items-center gap-3 p-5">
            <Image
              src={Destination}
              alt="Destination Port Icon"
              className="mt-1 h-10 w-10"
            />
            <div>
              <div className="text-[19px] font-[600] uppercase text-[#000000]">
                Destination Port
              </div>
              <div className="text-[23px] font-[800]">Marrakech, Morocco</div>
            </div>
          </div>

          <div className="flex items-center gap-3 p-5">
            <Truck />
            <div>
              <div className="text-[19px] font-[600] uppercase text-[#000000]">
                Shipper
              </div>
              <div className="text-[23px] font-[800]">Ubuntu Shipping LLC</div>
            </div>
          </div>

          <div className="flex items-center gap-3 p-5">
            <Image
              src={Shiper}
              alt="Shiper Details icon"
              className="mt-1 h-10 w-10"
            />
            <div>
              <div className="text-[19px] font-medium uppercase text-[#000000]">
                Consignee
              </div>
              <div className="text-[23px] font-bold text-[#000000]">
                Afiim Shippers
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3 p-5">
            <Image
              src={Consignee}
              alt="Consignee Icon"
              className="mt-1 h-10 w-10"
            />
            <div>
              <div className="text-[19px] font-medium uppercase text-[#000000]">
                Booking Date
              </div>
              <div className="text-[23px] font-bold text-[#000000]">
                Feb 3, 2025
              </div>
            </div>
          </div>
        </div>

        {/* Invoice Details */}
        <div className="grid grid-cols-2 gap-6">
          <div className="grid">
            <ul className="mb-6 flex items-center justify-between gap-4">
              <li>Shipment Overview</li>
              <li>Vendor Payments</li>
              <li>Invoices</li>
              <li>Documents</li>
            </ul>

            <div className="mb-6 flex items-center gap-3">
              <Image
                src={Consignee}
                alt="Commodity Details Icon"
                className="h-10 w-10"
              />
              <span className="text-[19px] font-[600] text-[#000000]">
                Invoice Info
              </span>
            </div>
            <CardHeader>
              <p className="text-[16px] font-medium text-[#000000]">
                Recipient
              </p>
              <h3 className="text-[20px] font-medium text-[#000000]">
                Morocco Souks
              </h3>
            </CardHeader>
            <Card className="border-none bg-[#8BC5E326] p-5">
              <CardContent>
                <CardTitle className="mb-6 text-[20px] text-[#000000]">
                  Import of Bags of Beans form Nigeria{" "}
                  <hr className="mt-2 w-full border-[#4299FF]" />
                </CardTitle>
                <CardDescription>
                  {/* Insurance Policy */}
                  <div className="mb-6 gap-16 uppercase">
                    <div className="flex items-center justify-between">
                      <p className="text-[16px] font-[400] text-[#000000]">
                        Insurance Policy
                      </p>

                      <p className="text-[16px] font-[400] text-[#000000]">
                        Invoice ID
                      </p>
                    </div>
                  </div>

                  {/* Goods in Transit */}
                  <div className="mb-6 gap-16 uppercase">
                    <div className="flex items-center justify-between">
                      <p className="text-[20px] font-[800] text-[#000000]">
                        Goods in Transit (GIT)
                      </p>

                      <p className="text-[20px] font-[800] text-[#000000]">
                        #657890
                      </p>
                    </div>
                  </div>

                  {/* Service Details */}
                  <div className="mb-6 w-full gap-16 rounded-full bg-white px-6 py-2 uppercase">
                    <div className="flex items-center justify-between">
                      <p className="text-[16px] font-[400] text-[#000000]">
                        Service
                      </p>

                      <p className="text-[16px] font-[400] text-[#000000]">
                        Amount
                      </p>
                    </div>
                  </div>

                  {/* Freight Details */}
                  <div className="mb-4 gap-16">
                    <div className="mb-2 ml-2 flex items-center justify-between">
                      <p className="text-[16px] font-[400] text-[#000000]">
                        Freight Cost
                      </p>

                      <p className="text-[16px] font-[400] text-[#000000]">
                        $14,098.00
                      </p>
                    </div>
                    <hr className="w-full border-[#4299FF]" />
                  </div>

                  <div className="mb-8 gap-16">
                    <div className="mb-2 ml-2 flex items-center justify-between">
                      <p className="text-[16px] font-[400] text-[#000000]">
                        Freight Cost
                      </p>

                      <p className="text-[16px] font-[400] text-[#000000]">
                        $14,098.00
                      </p>
                    </div>
                    <hr className="w-full border-[#4299FF]" />
                  </div>

                  {/* Total Amount */}
                  <div className="gap-16">
                    <div className="ml-2 flex items-center justify-between">
                      <p className="text-[16px] font-[800] text-[#000000]">
                        Total Amount
                      </p>

                      <p className="text-[16px] font-[800] text-[#000000]">
                        $28,196.00
                      </p>
                    </div>
                  </div>
                </CardDescription>
              </CardContent>
            </Card>
          </div>
          <div>
            <Card className="border-none bg-[#8BC5E326]">
              <CardHeader>
                <CardTitle className="mb-4 text-[20px] font-[800] leading-[32px] tracking-[-4%] text-[#192A3E]">
                  Quote Timeline
                </CardTitle>
                <CardContent>
                  <div>
                    {flow.map((item, key) => {
                      return (
                        <div key={key}>
                          <div className="flex items-center gap-4">
                            <div className="h-10 w-10 rounded-full bg-gray-500 p-4">
                              <div className="h-full w-full rounded-full bg-white"></div>
                            </div>
                            <div>
                              <h1 className="text-lg font-bold text-blue-950">
                                {item.name}
                              </h1>
                              <p className="text-sm text-gray-400">
                                {item.time}
                              </p>
                            </div>
                          </div>
                          {key !== flow.length - 1 && (
                            <div className="flex w-3 flex-col items-center justify-center gap-2">
                              {flow.map(val => {
                                return (
                                  <div
                                    key={val.name}
                                    className="border-l-6 h-2 w-2 border-black"
                                  ></div>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </CardHeader>
            </Card>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default Shipments;
