"use client";
import Image from "next/image";
import {
  ArrowRight,
  BookText,
  ChevronDown,
  Loader,
  Circle,
} from "lucide-react";
import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useToast } from "@/hooks/use-toast";

export const AddVendorHeader = () => {
  return (
    <div className="w-[100%] bg-primary px-10 py-4 h-[10vh] md:h-[5vh] lg:h-[10vh] flex items-center">
      <Image
        src="/ubuntu-logo-new.png"
        width={200}
        height={200}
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
      className="relative w-[100px] md:w-[250px] lg:w-[400px] inset-0 h-[90vh] flex px-4 py-4 md:py-20 justify-center text-white bg-cover bg-center"
      style={{
        backgroundImage: `url(/96358ff10bd8de071032dbafe45d3a20.png)`,
      }}
    >
      <div className="absolute inset-0 bg-black/50 z-0" />
      <div className="relative z-10 w-full">
        <div className="hidden md:block text-center">
          <h1 className="font-bold text-2xl underline">Add a Vendor</h1>
          <h6 className="text-xs font-normal font-Be_Vietnam_Pro">
            Create a new vendor profile
          </h6>
          <div className="my-8 md:my-16 text-left flex justify-center items-center gap-3">
            <div className="h-14 w-1 flex flex-col rounded-full border-none">
              <div
                className={`h-1/2 ${
                  currentStep === 1 ? "bg-primary" : "bg-[#FCFCFD]"
                } rounded-md`}
              ></div>
              <div
                className={`h-1/2 ${
                  currentStep === 2 ? "bg-primary" : "bg-[#FCFCFD]"
                } rounded-md`}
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
                  currentStep === 2 ? "text-white" : "text-[#a0a3a6]"
                }`}
                onClick={() => setCurrentStep(2)}
              >
                <BookText
                  size={15}
                  color={currentStep === 2 ? "#FFF" : "#a0a3a6"}
                />
                <h6 className="font-normal text-xs">Finance Info</h6>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
interface AddVendorDetailsFormProps {
  formData: {
    name: string;
    email: string;
    service_ids: string[];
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
  const { data: session } = useSession();
  const { toast } = useToast();
  const [services, setServices] = useState<{ id: number; name: string }[]>([]);
  const [showAddService, setShowAddService] = useState(false);
  const [newServiceName, setNewServiceName] = useState("");
  const [isAddingService, setIsAddingService] = useState(false);
  // Add loading state for services
  const [servicesLoading, setServicesLoading] = useState(true);

  useEffect(() => {
    const fetchServices = async () => {
      setServicesLoading(true);
      const token = session?.user?.accessToken;
      if (!token) {
        toast({
          title: "Authentication Error",
          description: "You must be logged in to fetch services.",
          variant: "destructive",
        });
        setServicesLoading(false);
        return;
      }
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_LOGISTICS_BACKEND_API_URL}/api/vendors/services`,
          {
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
          }
        );
        const data: { id: number; name: string }[] = await response.json();
        if (Array.isArray(data)) {
          setServices(data);
        }
      } catch (error) {
        console.error("Failed to fetch services:", error);
        toast({
          title: "Error",
          description: "Failed to fetch services. Please try again.",
          variant: "destructive",
        });
      } finally {
        setServicesLoading(false);
      }
    };
    fetchServices();
  }, [session?.user?.accessToken, toast]);

  const handleServiceChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value;
    if (value === "add-service") {
      setShowAddService(true);
      return;
    }
    // If value is empty, clear selection
    if (!value) {
      handleInputChange({
        target: {
          name: "service_ids",
          value: JSON.stringify([]),
        },
      } as React.ChangeEvent<HTMLInputElement>);
      return;
    }
    handleInputChange({
      target: {
        name: "service_ids",
        value: JSON.stringify([value]), // keep as string
      },
    } as React.ChangeEvent<HTMLInputElement>);
  };

  return (
    <div className="px-4 lg:px-28 py-4">
      <p className="font-normal text-xs text-right">Step 1 of 2</p>
      <h1 className="font-extrabold text-3xl mt-8">Vendor Details</h1>
      <p className="font-normal text-xs mt-1">
        Provide specific vendor information
      </p>
      <form className="my-12 md:w-[90%] lg:w-[70%] flex flex-col gap-4 font-Be_Vietnam_Pro">
        <div>
          <label htmlFor="name" className="block text-base font-semibold">
            Vendor Name
          </label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleInputChange}
            placeholder="Please Enter Name"
            className="w-full px-4 text-xs py-3 mt-1 bg-[#FCFCFD] border border-[#F1F1F3] rounded-lg focus:outline-none focus:ring-1 focus:ring-[#F1F1F3]"
          />
        </div>
        <div>
          <label htmlFor="email" className="block text-base font-semibold">
            Email Address
            <span className="font-normal text-xs"> (optional)</span>
          </label>
          <input
            type="text"
            name="email"
            value={formData.email}
            onChange={handleInputChange}
            placeholder="Please Enter Email Address"
            className="w-full px-4 text-xs py-3 mt-1 bg-[#FCFCFD] border border-[#F1F1F3] rounded-lg focus:outline-none focus:ring-1 focus:ring-[#F1F1F3]"
          />
        </div>
        <div>
          <label
            htmlFor="service_ids"
            className="block text-base font-semibold"
          >
            Services
          </label>
          {servicesLoading ? (
            <div className="w-full px-4 py-3 mt-1 text-xs bg-[#FCFCFD] border border-[#F1F1F3] rounded-lg text-gray-400">
              Loading services...
            </div>
          ) : (
            <select
              id="service_ids"
              name="service_ids"
              value={formData.service_ids?.[0] ?? ""}
              onChange={handleServiceChange}
              className="w-full px-4 text-xs py-3 mt-1 bg-[#FCFCFD] border border-[#F1F1F3] rounded-lg focus:outline-none focus:ring-1 focus:ring-[#F1F1F3]"
            >
              <option value="" disabled>
                Select Service
              </option>
              {services.map((service) => (
                <option key={service.id} value={service.id.toString()}>
                  {service.name}
                </option>
              ))}
              <option value="add-service">+ Add a Service</option>
            </select>
          )}
          {showAddService && (
            <div className="mt-2 flex gap-2">
              <input
                type="text"
                value={newServiceName}
                onChange={(e) => setNewServiceName(e.target.value)}
                placeholder="Enter new service name"
                className="px-2 py-1 border rounded text-xs"
                required
              />
              <button
                type="button"
                className="px-4 py-1 bg-primary text-white rounded text-xs"
                disabled={isAddingService}
                onClick={async () => {
                  if (!newServiceName.trim()) return;
                  const token = session?.user?.accessToken;
                  if (!token) {
                    toast({
                      title: "Authentication Error",
                      description: "You must be logged in to add a service.",
                      variant: "destructive",
                    });
                    return;
                  }
                  setIsAddingService(true);
                  try {
                    const response = await fetch(
                      `${process.env.NEXT_PUBLIC_LOGISTICS_BACKEND_API_URL}/api/vendors/services`,
                      {
                        method: "POST",
                        headers: {
                          "Content-Type": "application/json",
                          Authorization: `Bearer ${token}`,
                        },
                        body: JSON.stringify({ name: newServiceName }),
                      }
                    );
                    const data = await response.json();
                    if (data && data.id) {
                      setServices((prev) => [
                        ...prev,
                        { id: data.id, name: data.name },
                      ]);
                      handleInputChange({
                        target: {
                          name: "service_ids",
                          value: JSON.stringify([data.id.toString()]),
                        },
                      } as React.ChangeEvent<HTMLInputElement>);
                      setShowAddService(false);
                      setNewServiceName("");
                    }
                  } catch (error) {
                    console.error("Failed to add service:", error);
                  } finally {
                    setIsAddingService(false);
                  }
                }}
              >
                {isAddingService ? "Adding..." : "Add"}
              </button>
              <button
                type="button"
                className="px-2 py-1 text-xs text-gray-500"
                onClick={() => {
                  setShowAddService(false);
                  setNewServiceName("");
                }}
              >
                Cancel
              </button>
            </div>
          )}
        </div>
        <button
          type="button"
          onClick={nextStep}
          className="flex items-center justify-center gap-2 mt-16 bg-primary px-20 py-2 text-[#FFF] font-semibold text-xs cursor-pointer md:w-[50%] transition-colors duration-300 hover:bg-purple-950"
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
    payment_timing: string;
    days_due: string;
    percentage_due: string;
    payment_method: string;
    country: string;
    bank_name: string;
    account_number: string;
    mobile_network?: string;
    mobile_code?: string;
  };
  handleInputChange: (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => void;
  prevStep: () => void;
  handleSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
  isSubmitting: boolean;
}
export const AddVendorFinanceForm = ({
  formData,
  handleInputChange,
  handleSubmit,
  prevStep,
  isSubmitting,
}: AddVendorFinanceFormProps) => {
  const { data: session } = useSession();
  const { toast } = useToast();
  const [paymentTiming, setPaymentTiming] = useState(
    formData.payment_timing || "BEFORE"
  );
  const [countryOptions, setCountryOptions] = useState<string[]>([]);
  // Add loading state for countries
  const [countryLoading, setCountryLoading] = useState(true);

  useEffect(() => {
    const fetchCountries = async () => {
      setCountryLoading(true);
      const token = session?.user?.accessToken;
      if (!token) {
        toast({
          title: "Authentication Error",
          description: "You must be logged in to fetch countries.",
          variant: "destructive",
        });
        setCountryLoading(false);
        return;
      }
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_AUTH_API_URL}/auth/countries/`,
          {
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
          }
        );
        const data: { name: string }[] = await response.json();
        if (Array.isArray(data)) {
          setCountryOptions(data.map((c) => c.name));
        }
      } catch (error) {
        console.error("Failed to fetch countries:", error);
      } finally {
        setCountryLoading(false);
      }
    };
    fetchCountries();
  }, [session?.user?.accessToken, toast]);

  const updatePaymentTiming = (value: string) => {
    setPaymentTiming(value);
    handleInputChange({
      target: {
        name: "payment_timing",
        value: value,
      },
    } as React.ChangeEvent<HTMLInputElement>);
  };

  return (
    <div className="px-4 lg:px-28 py-4">
      <div className="flex items-center justify-between md:hidden">
        <button
          className="text-xs px-3 py-2 bg-primary cursor-pointer text-[#FFF] font-semibold rounded-md hover:bg-[#90afbd] transition-colors duration-300"
          onClick={prevStep}
        >
          Back
        </button>
        <p className="font-normal text-xs text-right">Step 2 of 2</p>
      </div>
      <p className="hidden md:block font-normal text-xs text-right">
        Step 2 of 2
      </p>
      <h1 className="font-extrabold text-3xl mt-8">Finance Information</h1>
      <p className="font-normal text-xs mt-1">Add Vendor Payment Details</p>
      <form
        onSubmit={handleSubmit}
        className="my-12 flex flex-col gap-4 font-Be_Vietnam_Pro"
      >
        <div>
          <h6 className="text-[#656567] text-xs font-semibold mb-3">
            Payment Terms
          </h6>
          <h2 className="font-semibold">Payment Timing</h2>
          <div className="flex mt-2 space-x-2">
            <button
              type="button"
              className={`flex items-center justify-center gap-1 px-2 py-2 rounded-lg smallestText md:text-sm ${
                paymentTiming === "BEFORE"
                  ? "bg-primary/10 text-primary border border-primary"
                  : "bg-gray-100 text-gray-500"
              }`}
              onClick={() => updatePaymentTiming("BEFORE")}
            >
              {paymentTiming === "BEFORE" ? (
                <Circle
                  size={12}
                  color="hsl(var(--primary))"
                  fill="hsl(var(--primary))"
                />
              ) : (
                <Circle size={12} />
              )}
              Before Service
            </button>
            <button
              type="button"
              className={`flex items-center justify-center gap-1 px-2 py-2 rounded-lg smallestText md:text-sm ${
                paymentTiming === "AFTER"
                  ? "bg-primary/10 text-primary border border-primary"
                  : "bg-gray-100 text-gray-500"
              }`}
              onClick={() => updatePaymentTiming("AFTER")}
            >
              {paymentTiming === "AFTER" ? (
                <Circle
                  size={12}
                  color="hsl(var(--primary))"
                  fill="hsl(var(--primary))"
                />
              ) : (
                <Circle size={12} />
              )}
              After Service
            </button>
          </div>
        </div>

        {/* Number of Days and Percentage Due */}
        <div className="mb-4">
          <div className="flex flex-col md:flex-row justify-between items-center gap-8">
            {/* Number of Days */}
            <div className="w-full md:w-1/2 md:pr-2">
              <label
                htmlFor="numberOfDays"
                className="block font-semibold mb-2"
              >
                Number of Days
              </label>
              <div className="flex">
                <input
                  type="number"
                  id="days_due"
                  name="days_due"
                  value={formData.days_due}
                  onChange={handleInputChange}
                  placeholder="Please enter"
                  className="flex-grow p-2 bg-transparent border border-[#8080808C] text-xs rounded-l"
                  min="0"
                />
                <span className="px-3 py-2 bg-transparent border border-l-0 text-xs rounded-r flex items-center">
                  Days
                </span>
              </div>
            </div>

            {/* Percentage Due */}
            <div className="w-full md:w-1/2 md:pl-2">
              <label
                htmlFor="percentageDue"
                className="block font-semibold mb-2"
              >
                Percentage Due
              </label>
              <div className="flex">
                <input
                  type="number"
                  id="percentage_due"
                  name="percentage_due"
                  value={formData.percentage_due}
                  onChange={handleInputChange}
                  placeholder="Please enter"
                  className="flex-grow p-2 bg-transparent border border-[#8080808C] text-xs rounded-l"
                  min="0"
                  max="100"
                />
                <span className="px-3 py-2 bg-transparent border border-l-0 rounded-r text-xs flex items-center">
                  %
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Payment Method */}
        <div className="mb-4">
          <h6 className="text-[#656567] text-xs font-semibold mb-3">
            Payment Method
          </h6>
          <label className="block font-semibold mb-2">Payment Method</label>
          <div className="relative">
            <select
              id="payment_method"
              name="payment_method"
              title="Payment Method"
              value={formData.payment_method}
              onChange={handleInputChange}
              className="w-full px-2 py-3 text-xs border rounded-lg bg-[#FCFCFD]"
            >
              <option value="" disabled>
                Please select
              </option>
              <option value="BANK">Bank Account</option>
              <option value="MOBILE_MONEY">Mobile Money</option>
              <option value="BOTH">Both</option>
            </select>
          </div>
        </div>

        <div className="mb-6">
          <h6 className="text-[#656567] text-xs font-semibold mb-3">
            Banking Details
          </h6>
          <div className="mb-4">
            <label className="block font-semibold mb-2">Country</label>
            <div className="relative">
              <label htmlFor="country" className="sr-only">
                Country
              </label>
              {countryLoading ? (
                <div className="w-full px-2 py-3 text-xs border rounded-lg bg-[#FCFCFD] text-gray-400">
                  Loading countries...
                </div>
              ) : (
                <>
                  <select
                    id="country"
                    name="country"
                    title="Country"
                    value={formData.country}
                    onChange={handleInputChange}
                    className="w-full px-2 py-3 text-xs border rounded-lg appearance-none bg-[#FCFCFD]"
                  >
                    <option value="" disabled>
                      Please select
                    </option>
                    {countryOptions.map((name) => (
                      <option key={name} value={name}>
                        {name}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    size={18}
                    className="absolute right-3 top-3 text-gray-400"
                  />
                </>
              )}
            </div>
          </div>

          <div className="mb-4">
            <label className="block font-semibold mb-2">Bank Name</label>
            <label htmlFor="bank_name" className="sr-only">
              Bank Name
            </label>
            <input
              type="text"
              name="bank_name"
              placeholder="Please enter"
              value={formData.bank_name}
              onChange={handleInputChange}
              className="w-full px-2 py-3 text-xs border rounded-lg bg-[#FCFCFD]"
            />
          </div>

          <div className="mb-4">
            <label className="block font-semibold mb-2">Account Number</label>
            <label htmlFor="account_number" className="sr-only">
              Account Number
            </label>
            <input
              type="text"
              name="account_number"
              placeholder="Please enter"
              value={formData.account_number}
              onChange={handleInputChange}
              className="w-full px-2 py-3 text-xs border rounded-lg bg-[#FCFCFD]"
            />
          </div>

          <div className="mb-4">
            <h6 className="text-[#656567] text-xs font-semibold mb-3">
              Mobile Money (optional)
            </h6>
            <div className="mb-4">
              <label
                htmlFor="mobile_network"
                className="block font-semibold mb-2"
              >
                Network <span className="font-normal text-xs">(optional)</span>
              </label>
              <input
                type="text"
                name="mobile_network"
                placeholder="Please enter"
                value={formData.mobile_network ?? ""}
                onChange={handleInputChange}
                className="w-full px-2 py-3 text-xs border rounded-lg bg-[#FCFCFD]"
              />
            </div>
            <div className="mb-4">
              <label htmlFor="mobile_code" className="block font-semibold mb-2">
                Mobile Money Code{" "}
                <span className="font-normal text-xs">(optional)</span>
              </label>
              <input
                type="text"
                name="mobile_code"
                placeholder="Please enter"
                value={formData.mobile_code ?? ""}
                onChange={handleInputChange}
                className="w-full px-2 py-3 text-xs border rounded-lg bg-[#FCFCFD]"
              />
            </div>
          </div>
        </div>

        <div className="flex items-center justify-center">
          <button
            type="submit"
            className="flex items-center justify-center gap-2 mt-16 bg-primary px-12 py-2 text-[#FFF] font-semibold text-xs cursor-pointer md:w-[50%] transition-colors duration-300 hover:bg-purple-950"
          >
            {isSubmitting ? (
              <span className="flex items-center gap-4">
                <Loader className="animate-spin" />
              </span>
            ) : (
              "ADD VENDOR"
            )}
          </button>
        </div>
      </form>
    </div>
  );
};
