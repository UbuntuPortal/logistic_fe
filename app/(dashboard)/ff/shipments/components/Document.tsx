"use client";

import { FileText } from "lucide-react";
import Image from "next/image";

export default function DocumentsTab() {
  return (
    <div className="flex gap-6">
      {/* Documents Section */}
      <div className="flex-1">
        <div className="mb-4 flex items-center gap-2">
          <Image src="/icons/info.svg" alt="" width={20} height={20} />
          <span className="font-semibold text-[#000]">Shipment Details</span>
        </div>

        <div className="mb-6 grid grid-cols-2 gap-4">
          <div>
            <div className="mb-2 font-medium text-[#000]">
              Commercial Invoice
            </div>
            <div className="flex items-center gap-6 p-3">
              <FileText className="h-5 w-5 text-[#000]" />
              <div>
                <div className="font-bold text-[#000]">Document.Jpg</div>
                <a href="#" className="text-sm text-[#000] underline">
                  View File
                </a>
              </div>
            </div>
          </div>

          <div>
            <div className="mb-2 font-medium text-[#000]">Packing List</div>
            <div className="flex items-center gap-2 p-3">
              <FileText className="h-5 w-5 text-[#000]" />
              <div>
                <div className="font-bold text-[#000]">Document.Jpg</div>
                <a href="#" className="text-sm text-[#000] underline">
                  View File
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="mb-6">
          <div className="mb-2 font-medium text-[#000]">Bill of Loading</div>
          <div className="font-bold text-[#000]">N/A</div>
        </div>

        <div className="mb-6">
          <div className="mb-4 flex items-center gap-2">
            <Image src="/icons/info.svg" alt="" width={20} height={20} />
            <span className="font-semibold text-[#000]">Other Documents</span>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <div className="mb-2 font-medium text-[#000]">Document Title</div>
              <div className="flex items-center gap-2 p-3">
                <FileText className="h-5 w-5 text-[#000]" />
                <div>
                  <div className="font-bold text-[#000]">Document.Jpg</div>
                  <a href="#" className="text-sm text-[#000] underline">
                    View File
                  </a>
                </div>
              </div>
            </div>

            <div>
              <div className="mb-2 font-medium text-[#000]">Document Title</div>
              <div className="flex items-center gap-2 p-3">
                <FileText className="h-5 w-5 text-[#000]" />
                <div>
                  <div className="font-bold text-[#000]">Document.Jpg</div>
                  <a href="#" className="text-sm text-[#000] underline">
                    View File
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Upload Document Section */}
      <div className="w-[350px] rounded-lg bg-[#C0DBFB5E] p-6">
        <h2 className="mb-2 text-center text-lg font-bold text-[#000]">
          Upload Document
        </h2>
        <p className="mb-6 text-center text-sm text-[#000]">
          Upload the specified and approved document format.
        </p>

        <div className="mb-6 flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-[#C0DBFB5E] bg-[#C0DBFB5E] p-6">
          <div className="text-center">
            <Image
              src="/icons/downloadimg.svg"
              alt="Upload"
              width={60}
              height={60}
              className="mx-auto mb-2"
            />
            <div className="font-bold text-[#2d9cdb]">Document.pdf</div>
            <button className="text-sm text-[#2d9cdb]">Select File</button>
          </div>
        </div>

        <div className="mb-6">
          <label className="mb-2 block font-bold text-[#000]">
            Document Title{" "}
            <span className="text-sm font-bold text-[#969ba0]">Optional</span>
          </label>
          <input
            type="text"
            placeholder="Please Enter"
            className="w-full rounded-md border border-[#d0d6de] p-3 focus:border-[#2d9cdb] focus:outline-none"
          />
        </div>

        <button className="w-full rounded-md bg-[#a5c4d4] py-3 font-medium text-white transition-colors hover:bg-[#8bc5e3]">
          PROCEED
        </button>
      </div>
    </div>
  );
}
