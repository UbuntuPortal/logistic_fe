"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Plus } from "lucide-react";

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
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const Request = () => {
  return (
    <div className="mt-16">
      <Card className="max-w-full min-h-screen mx-auto space-x-10 space-y-10 py-10 px-10">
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
                  <DialogTitle>Workflow Details</DialogTitle>
                  <DialogDescription>Create a new workflow</DialogDescription>
                </DialogHeader>
                <Tabs defaultValue="Newworkflow">
                  <TabsList>
                    <TabsTrigger value="Description">Description</TabsTrigger>
                    <TabsTrigger value="Shipment">Shipment</TabsTrigger>
                    <TabsTrigger value="ModeandType">Mode & Type</TabsTrigger>
                    <TabsTrigger value="AddOn">AddOn</TabsTrigger>
                  </TabsList>
                  <TabsContent value="Description">
                    <form className="space-y-2">
                      <Label htmlFor="name"> Workflow Name</Label>
                      <Input id="name" placeholder="Workflow Name" />
                      <div></div>
                      <Label htmlFor="description"> Workflow Description</Label>
                      <Input
                        id="description"
                        placeholder="Workflow Description"
                      />
                    </form>
                  </TabsContent>
                  <TabsContent value="Shipment">
                    <form className="space-y-2">
                      <Label>Shipment Duration</Label>
                      <Select>
                        <SelectTrigger className="w-[300px]">
                          <SelectValue placeholder="Shipment Duration" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectGroup>
                            <SelectLabel>Duration</SelectLabel>
                            <SelectItem value="apple">2 Month</SelectItem>
                            <SelectItem value="banana">2 Month</SelectItem>
                            <SelectItem value="blueberry">2 Month</SelectItem>
                            <SelectItem value="grapes">2 Month</SelectItem>
                            <SelectItem value="pineapple">2 Month</SelectItem>
                          </SelectGroup>
                        </SelectContent>
                      </Select>
                      <div></div>
                      <Label>Total Anticipated Amount</Label>
                      <Input
                        type="amount"
                        placeholder="$ Total Anticipated Amount "
                      />
                    </form>
                  </TabsContent>
                  <TabsContent value="ModeandType">Mode and Type</TabsContent>
                  <TabsContent value="AddOn">Add On</TabsContent>
                </Tabs>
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
        <div className="max-w-7xl grid grid-cols-1 bg-[#8BC5E326] relative rounded-3xl p-10 sm:grid-cols-2 gap-8 mb-10">
          <div className="absolute right-0 top-1 bottom-1 w-1/3">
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
