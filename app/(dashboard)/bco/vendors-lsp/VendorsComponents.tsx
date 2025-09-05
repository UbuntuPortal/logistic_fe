// import Image from "next/image";
import Link from "next/link";
import { vendorTableData } from "./vendorData";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";

export const VendorsButton = () => {
  return (
    <Button className="float-right mt-10 flex items-center justify-center space-x-2 rounded-md bg-[#A5C4D4] px-6 py-4 text-white hover:bg-[#6d95a9]">
      <Link
        className="flex items-center justify-end space-x-2"
        href="/bco/vendors-lsp/add-vendor"
      >
        <Plus size={24} />
        <span className="font-semibold">Add Vendor</span>
      </Link>
    </Button>
  );
};

export const VendorForm = async () => {
  return (
    <form className="mt-24 space-y-3">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <label className="mb-2 block text-sm font-normal text-gray-700">
            Name
          </label>
          <input
            type="text"
            placeholder="Enter Name"
            className="mt-1 w-full rounded-sm border px-4 py-3 text-sm focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-2 block text-sm font-normal text-gray-700">
            ID
          </label>
          <input
            type="text"
            placeholder="Enter ID"
            className="mt-1 w-full rounded-sm border px-4 py-3 text-sm focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-2 block text-sm font-normal text-gray-700">
            Service
          </label>
          <input
            type="text"
            placeholder="Service"
            className="mt-1 w-full rounded-sm border px-4 py-3 text-sm focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-2 block text-sm font-normal text-gray-700">
            Date
          </label>
          <input
            type="text"
            placeholder="Date"
            className="mt-1 w-full rounded-sm border px-4 py-3 text-sm focus:outline-none"
          />
        </div>
      </div>
    </form>
  );
};

export const VendorTable = () => {
  return (
    <div className="mt-8">
      <div className="rounded-lg border bg-white">
        <Table>
          <TableHeader>
            <TableRow className="border-b border-[#F2F2F2]">
              <TableHead className="w-8 px-2 py-6 md:w-1/12 md:px-4">
                <Checkbox
                  id="select-all"
                  aria-label="Select all"
                  className="h-3 w-3 md:h-4 md:w-4"
                />
              </TableHead>
              <TableHead className="px-2 py-2 text-left text-sm font-semibold md:px-0 md:py-0">
                Invoice ID
              </TableHead>
              <TableHead className="px-2 py-2 text-left text-sm font-semibold md:px-0 md:py-0">
                Date
              </TableHead>
              <TableHead className="px-2 py-2 text-left text-sm font-semibold md:px-0 md:py-0">
                Name
              </TableHead>
              <TableHead className="px-2 py-2 text-left text-sm font-semibold md:px-0 md:py-0">
                Service
              </TableHead>
              <TableHead className="w-10 px-2 py-2 text-left text-sm font-semibold md:w-1/12 md:px-0 md:py-0">
                N of days
              </TableHead>
              <TableHead className="w-10 px-2 py-2 text-left text-sm font-semibold md:w-1/12 md:px-0 md:py-0">
                Due
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {vendorTableData.map(
              ({ invoiceID, date, name, service, days, due }) => (
                <TableRow
                  key={invoiceID}
                  className="border-b border-[#F2F2F2] hover:bg-gray-50/50"
                >
                  <TableCell className="w-8 px-2 py-4 md:w-1/12 md:px-4">
                    <Checkbox
                      id={`select-${invoiceID}`}
                      aria-label={`Select ${invoiceID}`}
                      className="h-3 w-3 md:h-4 md:w-4"
                    />
                  </TableCell>
                  <TableCell className="py-4 text-sm font-semibold text-[#0B63F8]">
                    {invoiceID}
                  </TableCell>
                  <TableCell className="px-2 py-4 text-sm font-semibold md:px-0">
                    {date}
                  </TableCell>
                  <TableCell className="px-2 py-4 text-sm font-semibold md:px-0">
                    {name}
                  </TableCell>
                  <TableCell className="px-2 py-4 text-sm font-semibold md:px-0">
                    {service}
                  </TableCell>
                  <TableCell className="w-10 px-2 py-4 text-sm font-semibold md:w-1/12 md:px-0">
                    {days}
                  </TableCell>
                  <TableCell className="w-10 py-4 text-sm font-semibold md:w-1/12">
                    {due}%
                  </TableCell>
                </TableRow>
              )
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
};
