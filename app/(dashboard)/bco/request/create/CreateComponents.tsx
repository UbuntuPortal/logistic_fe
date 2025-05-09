"use client";
import { useState } from "react";
import { ArrowRight } from "lucide-react";

interface UploadDocumentProps {
  nextStep: () => void;
}

export const UploadDocument = ({ nextStep }: UploadDocumentProps) => {
  const [documents, setDocuments] = useState({
    credential: null,
    packingList: null,
    billOfLading: null,
  });

  const handleFileSelect = (type: keyof typeof documents) => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".pdf,.doc,.docx,.jpg,.jpeg,.png";
    input.onchange = (e) => {
      const target = e.target as HTMLInputElement;
      if (target && target.files && target.files.length > 0) {
        const target = e.target as HTMLInputElement | null;
        if (target && target.files && target.files.length > 0) {
          const file = target.files[0];
          setDocuments((prev) => ({
            ...prev,
            [type]: file,
          }));
        }
      }
      input.click();
    };
  };

  const getFileName = (file: File | null): string => {
    if (!file) return "Please Enter";
    return file.name.length > 20
      ? `${file.name.substring(0, 17)}...`
      : file.name;
  };
  return (
    <div className="pl-10 md:pl-28 pr-10 py-4">
      <p className="font-normal text-xs text-right">Step 1 of 2</p>
      <h1 className="font-extrabold text-4xl mt-8">Upload Document</h1>
      <p className="font-normal text-xs">
        Upload required document for your shipment
      </p>
      <form className="my-12 md:w-[90%] lg:w-[70%] flex flex-col gap-4 font-Be_Vietnam_Pro">
        {/* Credential Invoice */}
        <div className="space-y-2">
          <label className="block text-sm font-semibold text-[#262626]">
            Credential Invoice
          </label>
          <div className="flex">
            <div className="flex-1 border border-gray-300 rounded-l-md py-5 px-4 bg-[#FCFCFD]">
              <span className="text-[#656567]">
                {getFileName(documents.credential)}
              </span>
            </div>
            <button
              onClick={() => handleFileSelect("credential")}
              className="flex items-center justify-center px-8 bg-[#A5C4D4] hover:bg-[#84a1b0] text-[#FFFFFF] text-sm rounded-r-md transition-colors"
            >
              <span className="font-bold">SELECT</span>
            </button>
          </div>
        </div>

        {/* Packing List */}
        <div className="space-y-2">
          <label className="block text-sm font-semibold text-[#262626]">
            Packing List
          </label>
          <div className="flex">
            <div className="flex-1 border border-gray-300 rounded-l-md py-5 px-4 bg-[#FCFCFD]">
              <span className="text-[#656567]">
                {getFileName(documents.packingList)}
              </span>
            </div>
            <button
              onClick={() => handleFileSelect("packingList")}
              className="flex items-center justify-center px-8 bg-[#A5C4D4] hover:bg-[#84a1b0] text-[#FFFFFF] text-sm rounded-r-md transition-colors"
            >
              <span className="font-medium">SELECT</span>
            </button>
          </div>
        </div>

        {/* Bill of Loading */}
        <div className="space-y-2">
          <label className="block text-sm font-semibold text-[#262626]">
            Bill of Lading
          </label>
          <div className="flex">
            <div className="flex-1 border border-gray-300 rounded-l-md py-5 px-4 bg-[#FCFCFD]">
              <span className="text-[#656567]">
                {getFileName(documents.billOfLading)}
              </span>
            </div>
            <button
              onClick={() => handleFileSelect("billOfLading")}
              className="flex items-center justify-center px-8 bg-[#A5C4D4] hover:bg-[#84a1b0] text-[#FFFFFF] text-sm rounded-r-md transition-colors"
            >
              <span className="font-medium">SELECT</span>
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={nextStep}
          className="flex items-center justify-center gap-2 mt-14 bg-[#A5C4D4] px-12 py-3 text-[#FFF] font-semibold text-xs cursor-pointer md:w-[50%] transition-colors duration-300 hover:bg-[#90afbd]"
        >
          <h6>NEXT</h6>
          <ArrowRight size={15} />
        </button>
      </form>
    </div>
  );
};
