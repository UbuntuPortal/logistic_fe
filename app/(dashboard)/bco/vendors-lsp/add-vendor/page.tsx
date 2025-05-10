"use client";
import { useState } from "react";
import Image from "next/image";
import { ArrowRight, BookText, Banknote, ChevronDown, X } from "lucide-react";

const AddVendorPage = () => {
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    // Vendor Details (Step 1)
    vendorName: "",
    email: "",
    service: "",

    // Finance Info (Step 2)
    accountNumber: "",
    bankName: "",
    taxId: "",
  });

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const nextStep = () => {
    setCurrentStep(2);
  };

  const prevStep = () => {
    setCurrentStep(1);
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    console.log("Form submitted:", formData);
    alert("Vendor added successfully!");
  };

  return (
    <>
      <AddVendorHeader />
      <div className="flex h-[90vh]">
        <div className="w-[400px] shrink-0">
          <AddVendorSideNav
            currentStep={currentStep}
            setCurrentStep={setCurrentStep}
          />
        </div>
        <main className="flex-1 overflow-auto">
          {currentStep === 1 ? (
            <AddVendorDetailsForm
              formData={formData}
              handleInputChange={handleInputChange}
              nextStep={nextStep}
            />
          ) : (
            <AddVendorFinanceForm
              // formData={formData}
              handleInputChange={handleInputChange}
              prevStep={prevStep}
              handleSubmit={handleSubmit}
            />
          )}
        </main>
      </div>
    </>
  );
};

export const AddVendorHeader = () => {
  return (
    <div className="w-[100%] bg-[#A5C4D4] px-10 py-4 h-[10vh] md:h-[5vh] lg:h-[10vh]">
      <Image
        src="/ubuntu-logo.png"
        width={100}
        height={100}
        alt="Ubuntu Logo"
      />
    </div>
  );
};

interface AddVendorSideNavProps {
  currentStep: number;
  setCurrentStep: (step: number) => void;
}

export const AddVendorSideNav = ({
  currentStep,
  setCurrentStep,
}: AddVendorSideNavProps) => {
  return (
    <div
      className="w-[400px] inset-0 bg-[#000000]/40 h-[90vh] flex py-4 md:py-20 justify-center text-white bg-cover bg-center"
      style={{
        backgroundImage: `url(/96358ff10bd8de071032dbafe45d3a20.png)`,
      }}
    >
      <div>
        <h1 className="font-bold text-2xl underline">Add a Vendor</h1>
        <h6 className="text-xs font-normal font-Be_Vietnam_Pro">
          Create a new vendor profile
        </h6>
        <div className="my-8 md:my-16 text-left flex items-center gap-3">
          <div className="h-14 w-1 flex flex-col rounded-full border-none">
            <div
              className={`h-1/2 ${
                currentStep === 1 ? "bg-[#A5C4D4]" : "bg-white"
              }`}
            ></div>
            <div
              className={`h-1/2 ${
                currentStep === 2 ? "bg-[#A5C4D4]" : "bg-white"
              }`}
            ></div>
          </div>
          <div className="flex flex-col items-start gap-3 font-Be_Vietnam_Pro">
            <div
              className={`flex items-center gap-1 cursor-pointer ${
                currentStep === 1 ? "text-white" : "text-[#969BA0]"
              }`}
              onClick={() => setCurrentStep(1)}
            >
              <BookText
                size={15}
                color={currentStep === 1 ? "#FFF" : "#969BA0"}
              />
              <h6 className="font-normal text-xs">Vendor Details</h6>
            </div>
            <div
              className={`flex items-center gap-1 cursor-pointer ${
                currentStep === 2 ? "text-white" : "text-[#969BA0]"
              }`}
              onClick={() => setCurrentStep(2)}
            >
              <Banknote
                size={15}
                color={currentStep === 2 ? "#FFF" : "#969BA0"}
              />
              <h6 className="font-normal text-xs">Finance Info</h6>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
interface AddVendorDetailsFormProps {
  formData: {
    vendorName: string;
    email: string;
    service: string;
  };
  handleInputChange: (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => void;
  nextStep: () => void;
}

export const AddVendorDetailsForm = ({
  formData,
  handleInputChange,
  nextStep,
}: AddVendorDetailsFormProps) => {
  return (
    <div className="pl-10 md:pl-28 pr-10 py-4">
      <p className="font-normal text-xs text-right">Step 1 of 2</p>
      <h1 className="font-extrabold text-3xl mt-8">Vendor Details</h1>
      <p className="font-normal text-xs">Provide specific vendor information</p>
      <form className="my-12 md:w-[90%] lg:w-[70%] flex flex-col gap-4 font-Be_Vietnam_Pro">
        <div>
          <label className="block text-base font-semibold">Vendor Name</label>
          <input
            type="text"
            name="vendorName"
            value={formData.vendorName}
            onChange={handleInputChange}
            placeholder="Please Enter Name"
            className="w-full px-4 text-xs py-3 mt-1 bg-[#FCFCFD] border rounded-sm focus:outline-none focus:ring-1 focus:ring-[#F1F1F3]"
          />
        </div>
        <div>
          <label className="block text-base font-semibold">
            Email Address
            <span className="font-normal text-xs"> (optional)</span>
          </label>
          <input
            type="text"
            name="email"
            value={formData.email}
            onChange={handleInputChange}
            placeholder="Please Enter Email Address"
            className="w-full px-4 text-xs py-3 mt-1 bg-[#FCFCFD] border rounded-sm focus:outline-none focus:ring-1 focus:ring-[#F1F1F3]"
          />
        </div>
        <div>
          <label htmlFor="service" className="block text-base font-semibold">
            Services
          </label>
          <select
            id="service"
            name="service"
            value={formData.service}
            onChange={handleInputChange}
            className="w-full px-4 text-xs py-3 mt-1 bg-[#FCFCFD] border rounded-sm focus:outline-none focus:ring-1 focus:ring-[#F1F1F3]"
          >
            <option value="" disabled>
              Select Service
            </option>
            <option value="port to port">Port to Port</option>
            <option value="land to port">Land to Port</option>
          </select>
        </div>
        <button
          type="button"
          onClick={nextStep}
          className="flex items-center justify-center gap-2 mt-16 bg-[#A5C4D4] px-12 py-2 text-[#FFF] font-semibold text-xs cursor-pointer md:w-[50%] transition-colors duration-300 hover:bg-[#90afbd]"
        >
          <h6>NEXT</h6>
          <ArrowRight size={15} />
        </button>
      </form>
    </div>
  );
};

interface AddVendorFinanceFormProps {
  formData: {
    accountNumber: string;
    bankName: string;
    taxId: string;
  };
  handleInputChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  prevStep: () => void;
  handleSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
}

export const AddVendorFinanceForm = ({
  handleSubmit,
}: Omit<AddVendorFinanceFormProps, "formData">) => {
  const [paymentTiming, setPaymentTiming] = useState("before");
  const [selectedPaymentMethods, setSelectedPaymentMethods] = useState([
    "bank",
    "mobile",
  ]);

  const togglePaymentMethod = (method: string): void => {
    if (selectedPaymentMethods.includes(method)) {
      setSelectedPaymentMethods(
        selectedPaymentMethods.filter((m: string) => m !== method)
      );
    } else {
      setSelectedPaymentMethods([...selectedPaymentMethods, method]);
    }
  };
  return (
    <div className="pl-10 md:pl-28 pr-10 py-4">
      <p className="font-normal text-xs text-right">Step 2 of 2</p>
      <h1 className="font-extrabold text-3xl mt-8">Finance Information</h1>
      <p className="font-normal text-xs">Add Vendor Payment Details</p>
      <form
        onSubmit={handleSubmit}
        className="my-12 md:w-[90%] lg:w-[70%] flex flex-col gap-4 font-Be_Vietnam_Pro"
      >
        <div>
          <h6 className="text-[#656567] text-xs font-semibold mb-3">
            Payment Terms
          </h6>
          <h2 className="font-semibold">Payment Timing</h2>
          <div className="flex mt-2 space-x-2">
            <button
              className={`px-4 py-2 rounded-full text-sm ${
                paymentTiming === "before"
                  ? "bg-teal-100 text-teal-600 border border-teal-200"
                  : "bg-gray-100 text-gray-500"
              }`}
              onClick={() => setPaymentTiming("before")}
            >
              Before Service
            </button>
            <button
              className={`px-4 py-2 rounded-full text-sm ${
                paymentTiming === "after"
                  ? "bg-teal-100 text-teal-600 border border-teal-200"
                  : "bg-gray-100 text-gray-500"
              }`}
              onClick={() => setPaymentTiming("after")}
            >
              After Service
            </button>
          </div>
        </div>

        <div className="mb-4">
          <div className="flex justify-between items-center gap-8">
            <div className="w-1/2 pr-2">
              <label className="block font-semibold mb-2">Number of Days</label>
              <div className="flex">
                <input
                  type="text"
                  placeholder="Please enter"
                  className="flex-grow p-2 border rounded-l"
                />
                <span className="bg-gray-100 px-3 py-2 border border-l-0 rounded-r flex items-center">
                  Days
                </span>
              </div>
            </div>
            <div className="w-1/2 pl-2">
              <label className="block font-semibold mb-2">Percentage Due</label>
              <div className="flex">
                <input
                  type="text"
                  placeholder="Please enter"
                  className="flex-grow p-2 border rounded-l"
                />
                <span className="bg-gray-100 px-3 py-2 border border-l-0 rounded-r flex items-center">
                  %
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="mb-4">
          <h6 className="text-[#656567] text-xs font-semibold mb-3">
            Payment Method
          </h6>
          <label className="block font-semibold mb-2">Add Payment</label>
          <div className="relative">
            <div className="p-2 border rounded flex flex-wrap">
              {selectedPaymentMethods.includes("bank") && (
                <div className="bg-gray-100 rounded px-3 py-1 mr-2 mb-1 flex items-center">
                  <span className="mr-1 text-sm">Bank Account</span>
                  <X
                    size={16}
                    className="cursor-pointer"
                    onClick={() => togglePaymentMethod("bank")}
                  />
                </div>
              )}
              {selectedPaymentMethods.includes("mobile") && (
                <div className="bg-gray-100 rounded px-3 py-1 mr-2 mb-1 flex items-center">
                  <span className="mr-1 text-sm">Mobile Money</span>
                  <X
                    size={16}
                    className="cursor-pointer"
                    onClick={() => togglePaymentMethod("mobile")}
                  />
                </div>
              )}
              <div className="flex-grow"></div>
              <ChevronDown size={18} className="ml-auto" />
            </div>
          </div>
        </div>

        <div className="mb-6">
          <h6 className="text-[#656567] text-xs font-semibold mb-3">
            Banking Details
          </h6>
          <div className="mb-4">
            <label className="block font-semibold mb-2">Country</label>
            <div className="relative">
              <label htmlFor="bankName" className="sr-only">
                Bank Name
              </label>
              <select
                id="bankName"
                className="w-full p-2 border rounded appearance-none bg-white"
              >
                <option>Others</option>
                <option>United States</option>
                <option>Canada</option>
                <option>United Kingdom</option>
              </select>
              <ChevronDown
                size={18}
                className="absolute right-3 top-3 text-gray-400"
              />
            </div>
          </div>

          <div className="mb-4">
            <label className="block font-semibold mb-2">Bank Name</label>
            <label htmlFor="bankName" className="sr-only">
              Bank Name
            </label>
            <select id="bankName" className="w-full p-2 border rounded">
              <option>Please select</option>
            </select>
          </div>

          <div className="mb-4">
            <label className="block font-semibold mb-2">Account Number</label>
            <input
              type="text"
              placeholder="Please enter"
              className="w-full p-2 border rounded"
            />
          </div>

          <div className="mb-4">
            <h6 className="text-[#656567] text-xs font-semibold mb-3">
              Mobile Money (optional)
            </h6>
            <div className="mb-4">
              <label className="block font-semibold mb-2">Network</label>
              <div className="relative">
                <select
                  className="w-full p-2 border rounded appearance-none bg-white"
                  title="Select a network"
                >
                  <option>Please select</option>
                </select>
                <ChevronDown
                  size={18}
                  className="absolute right-3 top-3 text-gray-400"
                />
              </div>
            </div>

            <div className="mb-4">
              <label className="block font-semibold mb-2">
                Mobile Money Code
              </label>
              <input
                type="text"
                placeholder="Please enter"
                className="w-full p-2 border rounded"
              />
            </div>
          </div>
        </div>

        <div className="flex items-center justify-center">
          <button
            type="submit"
            className="bg-green-500 px-12 py-2 text-[#FFF] font-semibold text-xs cursor-pointer rounded-full transition-colors duration-300 hover:bg-green-700 font-Be_Vietnam_Pro"
          >
            ADD VENDOR
          </button>
        </div>
      </form>
    </div>
  );
};

export default AddVendorPage;
