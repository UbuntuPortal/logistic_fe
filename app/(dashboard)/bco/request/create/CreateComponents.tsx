"use client";
import { useState } from "react";
import { ArrowRight, ChevronDown } from "lucide-react";
import { FaPlus, FaMinus } from "react-icons/fa";
import Image from "next/image";
interface UploadDocumentProps {
  nextStep: () => void;
  onSuccessToggle: () => void;
}

interface SuccessUploadProps {
  nextStep: () => void;
  onSuccessToggle: () => void;
}

interface ShippingFormProps {
  onSubmit?: (formData: ShippingFormData) => void;

  nextStep: () => void;
}

interface ShippingFormData {
  originPort: string;
  destinationPort: string;
  shipper: string;
  consignee: string;
  shipmentType: "Import" | "Export";
  shipmentMode: (
    | "Air Freight"
    | "Land Freight"
    | "Sea Freight SSL"
    | "Sea Freight LCL"
  )[];
}

interface commodityInfo {
  id: number;
  commodityTitle: string;
  commodityName: string;
  commodityType: string;
  commodityNetWeight: number;
  commodityGrossWeight: number;
  commodityCargoValue: number;
}

interface documentSections {
  id: number;
  title: string;
  document: string;
  date: string;
  progress: number;
  fields: string[];
}

const documentSections: documentSections[] = [
  {
    id: 1,
    title: "COMMERCIAL INVOICE",
    document: "document-teams.jpg",
    date: "7 August 2023",
    progress: 50,
    fields: ["Origin port", "Destination port", "Shipper", "Consignee"],
  },
  {
    id: 2,
    title: "PACKING LIST",
    document: "document-teams.jpg",
    date: "7 August 2023",
    progress: 50,
    fields: ["Origin port", "Destination port", "Shipper", "Consignee"],
  },
  {
    id: 3,
    title: "BILL OF LADING",
    document: "document-teams.jpg",
    date: "7 August 2023",
    progress: 50,
    fields: ["Origin port", "Destination port", "Shipper", "Consignee"],
  },
];

const commodityInfo: commodityInfo[] = [
  {
    id: 1,
    commodityTitle: "Commodity 1",
    commodityName: "Bag of Beans",
    commodityType: "Sack",
    commodityNetWeight: 14,
    commodityGrossWeight: 17,
    commodityCargoValue: 14.0,
  },
  {
    id: 2,
    commodityTitle: "Commodity 2",
    commodityName: "Bag of Rice",
    commodityType: "Sack",
    commodityNetWeight: 16,
    commodityGrossWeight: 19,
    commodityCargoValue: 17.0,
  },
  {
    id: 3,
    commodityTitle: "Commodity 3",
    commodityName: "Bag of Sugar",
    commodityType: "Sack",
    commodityNetWeight: 12,
    commodityGrossWeight: 15,
    commodityCargoValue: 13.0,
  },
  {
    id: 4,
    commodityTitle: "Commodity 4",
    commodityName: "Bag of Flour",
    commodityType: "Sack",
    commodityNetWeight: 14,
    commodityGrossWeight: 17,
    commodityCargoValue: 14.0,
  },
  {
    id: 5,
    commodityTitle: "Commodity 5",
    commodityName: "Bag of Corn",
    commodityType: "Sack",
    commodityNetWeight: 14,
    commodityGrossWeight: 17,
    commodityCargoValue: 14.0,
  },
  {
    id: 6,
    commodityTitle: "Commodity 6",
    commodityName: "Bag of Wheat",
    commodityType: "Sack",
    commodityNetWeight: 14,
    commodityGrossWeight: 17,
    commodityCargoValue: 14.0,
  },
];

export const UploadDocument = ({ onSuccessToggle }: UploadDocumentProps) => {
  const [documents, setDocuments] = useState({
    credential: null,
    packingList: null,
    billOfLading: null,
  });

  const handleFileSelect = (type: keyof typeof documents) => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".pdf,.doc,.docx,.jpg,.jpeg,.png";
    input.onchange = e => {
      const target = e.target as HTMLInputElement;
      if (target && target.files && target.files.length > 0) {
        const file = target.files[0];
        setDocuments(prev => ({
          ...prev,
          [type]: file,
        }));
      }
    };
    input.click();
  };

  const getFileName = (file: File | null): string => {
    if (!file) return "Please Enter";
    return file.name.length > 20
      ? `${file.name.substring(0, 17)}...`
      : file.name;
  };

  const handleNext = () => {
    const missingDocuments = [];

    if (!documents.credential) {
      missingDocuments.push("Credential Invoice");
    }
    if (!documents.packingList) {
      missingDocuments.push("Packing List");
    }
    if (!documents.billOfLading) {
      missingDocuments.push("Bill of Lading");
    }

    if (missingDocuments.length > 0) {
      alert(
        `Please upload the following documents:\n- ${missingDocuments.join(
          "\n- "
        )}`
      );
      return;
    }

    onSuccessToggle();
  };

  return (
    <div className="py-4 pl-10 pr-10 md:pl-28">
      <p className="text-right text-xs font-normal">Step 1 of 05</p>
      <h1 className="mt-8 text-4xl font-extrabold">Upload Document</h1>
      <p className="text-xs font-normal">
        Upload required document for your shipment
      </p>
      <form className="font-Be_Vietnam_Pro my-12 flex flex-col gap-4 md:w-[90%] lg:w-[70%]">
        {/* Credential Invoice */}
        <div className="space-y-2">
          <label className="block text-sm font-semibold text-[#262626]">
            Credential Invoice
          </label>
          <div className="flex">
            <div className="flex-1 rounded-l-md border border-gray-300 bg-[#FCFCFD] px-4 py-5">
              <span className="text-[#656567]">
                {getFileName(documents.credential)}
              </span>
            </div>
            <button
              type="button"
              onClick={() => handleFileSelect("credential")}
              className={`flex items-center justify-center rounded-r-md text-sm transition-colors ${
                documents.credential
                  ? "border-gray-500 bg-[#F0F0F0] px-4 text-[#A5C4D4] hover:bg-[#d4d4d4]"
                  : "bg-[#A5C4D4] px-8 text-[#FFFFFF] hover:bg-[#84a1b0]"
              }`}
            >
              <span className="font-bold">
                {documents.credential ? "RE-UPLOAD" : "SELECT"}
              </span>
            </button>
          </div>
        </div>

        {/* Packing List */}
        <div className="space-y-2">
          <label className="block text-sm font-semibold text-[#262626]">
            Packing List
          </label>
          <div className="flex">
            <div className="flex-1 rounded-l-md border border-gray-300 bg-[#FCFCFD] px-4 py-5">
              <span className="text-[#656567]">
                {getFileName(documents.packingList)}
              </span>
            </div>
            <button
              type="button"
              onClick={() => handleFileSelect("packingList")}
              className={`flex items-center justify-center rounded-r-md text-sm transition-colors ${
                documents.packingList
                  ? "border-gray-500 bg-[#F0F0F0] px-4 text-[#A5C4D4] hover:bg-[#d4d4d4]"
                  : "bg-[#A5C4D4] px-8 text-[#FFFFFF] hover:bg-[#84a1b0]"
              }`}
            >
              <span className="font-bold">
                {documents.packingList ? "RE-UPLOAD" : "SELECT"}
              </span>
            </button>
          </div>
        </div>

        {/* Bill of Loading */}
        <div className="space-y-2">
          <label className="block text-sm font-semibold text-[#262626]">
            Bill of Lading
          </label>
          <div className="flex">
            <div className="flex-1 rounded-l-md border border-gray-300 bg-[#FCFCFD] px-4 py-5">
              <span className="text-[#656567]">
                {getFileName(documents.billOfLading)}
              </span>
            </div>
            <button
              type="button"
              onClick={() => handleFileSelect("billOfLading")}
              className={`flex items-center justify-center rounded-r-md text-sm transition-colors ${
                documents.billOfLading
                  ? "border-gray-500 bg-[#F0F0F0] px-4 text-[#A5C4D4] hover:bg-[#d4d4d4]"
                  : "bg-[#A5C4D4] px-8 text-[#FFFFFF] hover:bg-[#84a1b0]"
              }`}
            >
              <span className="font-bold">
                {documents.billOfLading ? "RE-UPLOAD" : "SELECT"}
              </span>
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={handleNext}
          className="mt-14 flex cursor-pointer items-center justify-center gap-2 bg-[#A5C4D4] px-12 py-3 text-xs font-semibold text-[#FFF] transition-colors duration-300 hover:bg-[#90afbd] md:w-[50%]"
        >
          <h6>NEXT</h6>
          <ArrowRight size={15} />
        </button>
      </form>
    </div>
  );
};

export const SuccessfulUpload = ({
  nextStep,
  onSuccessToggle,
}: SuccessUploadProps) => {
  const handleNext = () => {
    onSuccessToggle();
    nextStep();
  };
  return (
    <div className="mx-auto flex h-screen w-full items-center justify-center bg-[#000] bg-opacity-50">
      <div className="w-full max-w-sm overflow-hidden rounded-2xl bg-[#D9D9D9] p-2">
        <div className="flex flex-col items-center justify-center rounded-2xl bg-[#FFFFFF] px-1 py-2">
          <h1 className="text-xs font-extrabold text-[#81D17C]">Successful</h1>
          <p className="smallerText font-normal text-[#81D17C]">
            Shipment details successfully fetched.
          </p>
          <p className="smallerText text-center font-normal leading-3 text-[#D9D9D9]">
            Your document has been verified and pre -filled correctly <br />
            Here’s a breakdown of your document
          </p>
          <div className="mt-2 flex w-full flex-col gap-3">
            {documentSections.map(section => (
              <div key={section.id} className="relative">
                <div className="absolute left-0 top-0 h-full w-full">
                  <Image
                    className="w-full object-cover"
                    src="/Subtract.png"
                    alt="image background"
                    width={100}
                    height={100}
                  />
                </div>
                <div className="relative px-4 py-1">
                  <div className="smallerText flex items-center justify-between pt-1 font-bold text-[#000000E0]">
                    <h1 className="uppercase">{section.title}</h1>
                    <h1>Shipment Date</h1>
                  </div>
                  <svg
                    className="my-1"
                    width="330"
                    height="2"
                    viewBox="0 0 543 2"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <line
                      x1="0.516602"
                      y1="0.928938"
                      x2="542.753"
                      y2="0.928938"
                      stroke="black"
                      strokeOpacity="0.12"
                      strokeWidth="0.810092"
                      strokeDasharray="2.43 2.43"
                    />
                  </svg>
                  <div className="smallerText flex items-center justify-between font-medium text-[#000000]">
                    <div className="flex items-center gap-1 pt-1">
                      <svg
                        width="13"
                        height="16"
                        viewBox="0 0 13 16"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path
                          d="M9.15009 1.52197H3.53345C2.17633 1.52197 1.07617 2.62213 1.07617 3.97925V12.0532C1.07617 13.4103 2.17633 14.5104 3.53345 14.5104H9.15009C10.5072 14.5104 11.6074 13.4103 11.6074 12.0532V3.97925C11.6074 2.62213 10.5072 1.52197 9.15009 1.52197Z"
                          stroke="black"
                          strokeWidth="1.21514"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        <path
                          d="M3.88477 4.3335H8.79932M3.88477 7.14182H8.79932M3.88477 9.95013H6.34204"
                          stroke="black"
                          strokeWidth="1.21514"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>

                      <h5>{section.document}</h5>
                    </div>
                    <div className="flex flex-col items-start">
                      <h5 className="smallerText font-normal text-[#00000073]">
                        {section.date}
                      </h5>
                      <h5 className="smallerText font-medium text-[#000000E0]">
                        {section.progress}%
                      </h5>
                    </div>
                  </div>
                  <p className="smallerText mt-2 font-normal text-[#00000073]">
                    Entries Covered
                  </p>
                  <svg
                    width="330"
                    height="2"
                    viewBox="0 0 543 2"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <line
                      x1="0.516602"
                      y1="0.928938"
                      x2="542.753"
                      y2="0.928938"
                      stroke="black"
                      strokeOpacity="0.12"
                      strokeWidth="0.810092"
                      strokeDasharray="2.43 2.43"
                    />
                  </svg>
                  <div className="flex items-center gap-3">
                    {section.fields.map((field, index) => (
                      <div
                        key={index}
                        className="smallerText my-1 inline-block rounded-lg border border-[#00000033] bg-[#D9D9D9] px-2 py-1 font-medium text-[#000000]"
                      >
                        <h5>{field}</h5>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="my-2 rounded-lg bg-[#EBEBEB] px-6 py-2 text-center">
            <h6 className="smallerText font-normal text-[#000000]">
              Fill in the filed that require attention, they’re indicated in
              red. If you don’t have them, you can fill them in any time during
              the shipment.
            </h6>
          </div>
        </div>
        <div className="my-4 flex items-center justify-center">
          <button
            type="button"
            onClick={handleNext}
            className="smallerText flex cursor-pointer items-center justify-center bg-[#A5C4D4] px-12 py-2 font-semibold text-[#FFF] transition-colors duration-300 hover:bg-[#90afbd] md:w-[50%]"
          >
            <h6>NEXT</h6>
            <ArrowRight size={12} />
          </button>
        </div>
      </div>
    </div>
  );
};

export const RequestInfo: React.FC<ShippingFormProps> = () => {
  const [formData, setFormData] = useState<ShippingFormData>({
    originPort: "",
    destinationPort: "",
    shipper: "",
    consignee: "",
    shipmentType: "Import",
    shipmentMode: ["Air Freight"],
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleShipmentTypeChange = (type: "Import" | "Export") => {
    setFormData(prev => ({ ...prev, shipmentType: type }));
  };

  const handleShipmentModeToggle = (
    mode: "Air Freight" | "Land Freight" | "Sea Freight SSL" | "Sea Freight LCL"
  ) => {
    setFormData(prev => {
      if (prev.shipmentMode.includes(mode)) {
        return {
          ...prev,
          shipmentMode: prev.shipmentMode.filter(m => m !== mode),
        };
      } else {
        return {
          ...prev,
          shipmentMode: [...prev.shipmentMode, mode],
        };
      }
    });
  };

  // const handleSubmit = (e: React.FormEvent) => {
  //   e.preventDefault();
  //   if (onSubmit) {
  //     onSubmit(formData);
  //   }
  // };

  return (
    <div className="py-4 pl-10 pr-10 md:pl-28">
      <p className="text-right text-xs font-normal">Step 2 of 05</p>
      <h1 className="mt-8 text-4xl font-extrabold">Request Info</h1>
      <p className="text-xs font-normal">
        Provide the specifics of your shipment request
      </p>
      <form className="font-Be_Vietnam_Pro my-12 flex flex-col gap-4 md:w-[90%] lg:w-[70%]">
        {/* Origin Port */}
        <div className="space-y-2">
          <label
            htmlFor="originPort"
            className="block text-sm font-semibold text-[#262626]"
          >
            Origin Port
          </label>
          <div className="relative">
            <input
              type="text"
              id="originPort"
              name="originPort"
              value={formData.originPort}
              onChange={handleInputChange}
              placeholder="Please Enter"
              className="w-full rounded-md border border-[#F1F1F3] bg-[#FCFCFD] p-4 text-sm"
            />
            <div className="absolute right-3 top-1/2 -translate-y-1/2 transform">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="4.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="lucide lucide-circle-icon lucide-circle text-[#C0DBFB]"
              >
                <circle cx="12" cy="12" r="10" />
              </svg>
            </div>
          </div>
        </div>

        {/* Destination Port */}
        <div className="space-y-2">
          <label
            htmlFor="destinationPort"
            className="block text-sm font-semibold text-[#262626]"
          >
            Destination Port
          </label>
          <div className="relative">
            <input
              type="text"
              id="destinationPort"
              name="destinationPort"
              value={formData.destinationPort}
              onChange={handleInputChange}
              placeholder="Please Enter"
              className="w-full rounded-md border border-[#F1F1F3] bg-[#FCFCFD] p-4 text-sm"
            />
            <div className="absolute right-3 top-1/2 -translate-y-1/2 transform">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="4.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="lucide lucide-circle-icon lucide-circle text-[#C0DBFB]"
              >
                <circle cx="12" cy="12" r="10" />
              </svg>
            </div>
          </div>
        </div>

        {/* Shipper and Consignee Row */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {/* Shipper */}
          <div className="space-y-2">
            <label
              htmlFor="shipper"
              className="block text-sm font-semibold text-[#262626]"
            >
              Shipper
            </label>
            <div className="relative">
              <input
                type="text"
                id="shipper"
                name="shipper"
                value={formData.shipper}
                onChange={handleInputChange}
                placeholder="Please Enter"
                className="w-full rounded-md border border-[#F1F1F3] bg-[#FCFCFD] px-4 py-3 pr-10 text-sm"
              />
              <div className="absolute right-3 top-1/2 -translate-y-1/2 transform">
                <ChevronDown className="h-5 w-5 text-gray-600" />
              </div>
            </div>
          </div>

          {/* Consignee */}
          <div className="space-y-2">
            <label
              htmlFor="consignee"
              className="block text-sm font-semibold text-[#262626]"
            >
              Consignee
            </label>
            <div className="relative">
              <input
                type="text"
                id="consignee"
                name="consignee"
                value={formData.consignee}
                onChange={handleInputChange}
                placeholder="Please Enter"
                className="w-full rounded-md border border-[#F1F1F3] bg-[#FCFCFD] px-4 py-3 pr-10 text-sm"
              />
              <div className="absolute right-3 top-1/2 -translate-y-1/2 transform">
                <ChevronDown className="h-5 w-5 text-gray-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Shipment Type */}
        <div className="space-y-2">
          <label className="block text-sm font-semibold text-[#262626]">
            Shipment type
          </label>
          <div className="flex space-x-2">
            <button
              type="button"
              onClick={() => handleShipmentTypeChange("Import")}
              className={`rounded-md border px-4 py-1 ${
                formData.shipmentType === "Import"
                  ? "border-[#C0DBFB] bg-blue-100 text-[#4299FF]"
                  : "border-gray-300 bg-white text-gray-600"
              }`}
            >
              Import {formData.shipmentType === "Import" && "✓"}
            </button>
            <button
              type="button"
              onClick={() => handleShipmentTypeChange("Export")}
              className={`rounded-md border px-4 py-1 ${
                formData.shipmentType === "Export"
                  ? "border-[#C0DBFB] bg-blue-100 text-[#4299FF]"
                  : "border-gray-300 bg-white text-gray-600"
              }`}
            >
              Export {formData.shipmentType === "Export" && "✓"}
            </button>
          </div>
        </div>

        {/* Shipment Mode */}
        <div className="space-y-2">
          <label className="block text-sm font-semibold text-[#262626]">
            Shipment Mode
          </label>
          <div className="flex flex-wrap gap-2">
            {(
              [
                "Air Freight",
                "Land Freight",
                "Sea Freight SSL",
                "Sea Freight LCL",
              ] as const
            ).map(mode => (
              <button
                key={mode}
                type="button"
                onClick={() => handleShipmentModeToggle(mode)}
                className={`rounded-md border px-4 py-1 ${
                  formData.shipmentMode.includes(mode)
                    ? "border-[#C0DBFB] bg-blue-100 text-[#4299FF]"
                    : "border-gray-300 bg-white text-gray-600"
                }`}
              >
                {mode} {formData.shipmentMode.includes(mode) && "✓"}
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          // onClick={handleNext}
          className="mt-14 flex cursor-pointer items-center justify-center gap-2 bg-[#A5C4D4] px-12 py-3 text-xs font-semibold text-[#FFF] transition-colors duration-300 hover:bg-[#90afbd] md:w-[50%]"
        >
          <h6>NEXT</h6>
          <ArrowRight size={15} />
        </button>
      </form>
    </div>
  );
};

export const CommodityInfo = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const toggleFAQ = (index: number): void => {
    setOpenIndex(openIndex === index ? null : index);
  };
  return (
    <div className="py-4 pl-10 pr-10 md:pl-28">
      <p className="text-right text-xs font-normal">Step 3 of 05</p>
      <h1 className="mt-8 text-4xl font-extrabold">Commodity Info</h1>
      <p className="text-xs font-normal">
        Share details of the commodity(ies) to be shipped
      </p>
      <div className="font-Be_Vietnam_Pro my-4 rounded-2xl bg-[#C0DBFB2B] px-2 py-2 md:w-[90%] lg:w-[70%]">
        <div className="w-full">
          {commodityInfo.map((commodity, index) => (
            <div
              key={index}
              className="mb-4 bg-[#FFFFFF] px-2 first:rounded-t-2xl"
            >
              <button
                className={`flex w-full items-center gap-x-4 py-3 text-left text-lg font-medium ${
                  openIndex === index && "border-b-2 border-[#A5C4D426]"
                }`}
                onClick={() => toggleFAQ(index)}
              >
                <span className="flex-1 text-left text-sm font-bold">
                  {commodity.commodityTitle}
                </span>
                <div className="flex items-center gap-x-2">
                  {openIndex === index && (
                    <span className="cursor-pointer text-xs font-normal text-[#A5C4D4] transition-opacity duration-300">
                      Edit Commodity Info
                    </span>
                  )}
                  <span
                    className={`cursor-pointer transition-transform duration-300 ${
                      openIndex === index ? "rotate-180" : "rotate-0"
                    }`}
                  >
                    {openIndex === index ? (
                      <FaMinus size={15} />
                    ) : (
                      <FaPlus size={15} />
                    )}
                  </span>
                </div>
              </button>

              <div
                className={`mt-2 grid w-full grid-cols-3 justify-items-center gap-4 overflow-hidden pb-2 transition-all duration-300 ${
                  openIndex === index
                    ? "max-h-40 opacity-100"
                    : "max-h-0 opacity-0"
                }`}
              >
                <div className="flex flex-col text-[#000000]">
                  <span className="smallerText font-normal">
                    Commodity/Package Name
                  </span>
                  <span className="text-xs font-semibold text-[#262626]">
                    {commodity.commodityName}
                  </span>
                </div>
                <div className="flex flex-col text-[#000000]">
                  <span className="smallerText font-normal">Package Type</span>
                  <span className="text-xs font-semibold text-[#262626]">
                    {commodity.commodityType}
                  </span>
                </div>
                <div className="flex flex-col text-[#000000]">
                  <span className="smallerText font-normal">
                    Package Weight (Net)
                  </span>
                  <span className="text-xs font-semibold text-[#262626]">
                    {commodity.commodityNetWeight} Tons
                  </span>
                </div>
                <div className="flex flex-col text-[#000000]">
                  <span className="smallerText font-normal">
                    Package Weight (Gross)
                  </span>
                  <span className="text-xs font-semibold text-[#262626]">
                    {commodity.commodityGrossWeight} Tons
                  </span>
                </div>
                <div className="flex flex-col text-[#000000]">
                  <span className="smallerText font-normal">Cargo Value</span>
                  <span className="text-xs font-semibold text-[#262626]">
                    ${commodity.commodityCargoValue}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
        <div className="flex flex-col items-center justify-center">
          <button className="mt-4 flex cursor-pointer items-center justify-center gap-2 py-3 text-xs font-semibold text-[#000000] transition-colors duration-300 hover:text-[#90afbd]">
            <FaPlus /> ADD NEW COMMODITY
          </button>
          <button
            type="button"
            // onClick={handleNext}
            className="my-6 flex cursor-pointer items-center justify-center gap-2 bg-[#A5C4D4] px-12 py-3 text-xs font-semibold text-[#FFF] transition-colors duration-300 hover:bg-[#90afbd] md:w-[50%]"
          >
            <h6>NEXT</h6>
            <ArrowRight size={15} />
          </button>
        </div>
      </div>
    </div>
  );
};

export const ShippingInfo = () => {
  return (
    <div className="py-4 pl-10 pr-10 md:pl-28">
      <p className="text-right text-xs font-normal">Step 4 of 05</p>
      <h1 className="mt-8 text-4xl font-extrabold">Shipping Info</h1>
      <p className="text-xs font-normal">Specify Shipping details</p>
      <form className="font-Be_Vietnam_Pro my-12 flex flex-col gap-4 md:w-[90%] lg:w-[70%]">
        <div className="space-y-2">
          <label
            htmlFor="originPort"
            className="block text-sm font-semibold text-[#262626]"
          >
            BL Number
          </label>
          <div>
            <input
              type="text"
              id="BLNumber"
              name="BLNumber"
              placeholder="Please Enter"
              className="w-full rounded-md border border-[#F1F1F3] bg-[#FCFCFD] p-4 text-sm"
            />
          </div>
        </div>
        <div className="space-y-2">
          <div className="flex flex-col items-start">
            <label
              htmlFor="originPort"
              className="block text-sm font-semibold text-[#262626]"
            >
              Container Number(s)
            </label>
            <span className="text-xs">
              Separate multiple with the <strong>Enter/Return</strong> key
            </span>
          </div>
          <div>
            <input
              type="text"
              id="containerNumber"
              name="containerNumber"
              placeholder="Please Enter"
              className="w-full rounded-md border border-[#F1F1F3] bg-[#FCFCFD] p-4 text-sm"
            />
          </div>
        </div>
        <div className="space-y-2">
          <label
            htmlFor="originPort"
            className="block text-sm font-semibold text-[#262626]"
          >
            Shipping Line
          </label>
          <div>
            <input
              type="text"
              id="shippingLine"
              name="BLNumber"
              placeholder="Please Enter"
              className="w-full rounded-md border border-[#F1F1F3] bg-[#FCFCFD] p-4 text-sm"
            />
          </div>
        </div>
        <div className="space-y-2">
          <label
            htmlFor="originPort"
            className="block text-sm font-semibold text-[#262626]"
          >
            Vessel Name
          </label>
          <div>
            <input
              type="text"
              id="vesselName"
              name="vesselName"
              placeholder="Please Enter"
              className="w-full rounded-md border border-[#F1F1F3] bg-[#FCFCFD] p-4 text-sm"
            />
          </div>
        </div>
        <button
          type="button"
          // onClick={handleNext}
          className="mt-14 flex cursor-pointer items-center justify-center gap-2 bg-[#A5C4D4] px-12 py-3 text-xs font-semibold text-[#FFF] transition-colors duration-300 hover:bg-[#90afbd] md:w-[50%]"
        >
          <h6>NEXT</h6>
          <ArrowRight size={15} />
        </button>
      </form>
    </div>
  );
};

export const ServiceInfo = () => {
  return (
    <div className="py-4 pl-10 pr-10 md:pl-28">
      <p className="text-right text-xs font-normal">Step 5 of 05</p>
      <h1 className="mt-8 text-4xl font-extrabold">Service Info</h1>
      <p className="text-xs font-normal">
        Choose your preferred service option
      </p>
      <form className="font-Be_Vietnam_Pro my-12 flex flex-col gap-4 md:w-[90%] lg:w-[70%]">
        <div className="space-y-2">
          <label
            htmlFor="originPort"
            className="block text-sm font-semibold text-[#262626]"
          >
            What Service(s) do you require?
          </label>
          <div className="relative">
            <input
              type="text"
              id="requiredService"
              name="requiredService"
              placeholder="Please Select"
              className="w-full rounded-md border border-[#F1F1F3] bg-[#FCFCFD] p-4 text-sm"
            />
            <div className="absolute right-3 top-1/2 -translate-y-1/2 transform">
              <svg
                width="15"
                height="10"
                viewBox="0 0 15 10"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path d="M0 0L7.5 10L15 0H0Z" fill="#0A0B0A" />
              </svg>
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <label
            htmlFor="originPort"
            className="block text-sm font-semibold text-[#262626]"
          >
            Select your freight forwarder
          </label>
          <div className="relative">
            <input
              type="text"
              id="freightForwarder"
              name="freightForwarder"
              placeholder="Please Select"
              className="w-full rounded-md border border-[#F1F1F3] bg-[#FCFCFD] p-4 text-sm"
            />
            <div className="absolute right-3 top-1/2 -translate-y-1/2 transform">
              <svg
                width="15"
                height="10"
                viewBox="0 0 15 10"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path d="M0 0L7.5 10L15 0H0Z" fill="#0A0B0A" />
              </svg>
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <label
            htmlFor="originPort"
            className="block text-sm font-semibold text-[#262626]"
          >
            What BCO is the shipment for?
          </label>
          <div className="relative">
            <input
              type="text"
              id="BCOShipment"
              name="BCOShipment"
              placeholder="Please Select"
              className="w-full rounded-md border border-[#F1F1F3] bg-[#FCFCFD] p-4 text-sm"
            />
            <div className="absolute right-3 top-1/2 -translate-y-1/2 transform">
              <svg
                width="15"
                height="10"
                viewBox="0 0 15 10"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path d="M0 0L7.5 10L15 0H0Z" fill="#0A0B0A" />
              </svg>
            </div>
          </div>
        </div>
        <button
          type="button"
          // onClick={handleNext}
          className="mt-14 flex cursor-pointer items-center justify-center gap-2 bg-[#A5C4D4] px-12 py-3 text-xs font-semibold text-[#FFF] transition-colors duration-300 hover:bg-[#90afbd] md:w-[50%]"
        >
          <h6>SEND REQUEST</h6>
        </button>
      </form>
    </div>
  );
};
