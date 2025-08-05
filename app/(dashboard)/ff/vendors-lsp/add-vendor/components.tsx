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
    <div className="flex h-[10vh] w-[100%] items-center bg-primary px-10 py-4 md:h-[5vh] lg:h-[10vh]">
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
      className="relative inset-0 flex h-[90vh] w-[100px] justify-center bg-cover bg-center px-4 py-4 text-white md:w-[250px] md:py-20 lg:w-[400px]"
      style={{
        backgroundImage: `url(/96358ff10bd8de071032dbafe45d3a20.png)`,
      }}
    >
      <div className="absolute inset-0 z-0 bg-black/50" />
      <div className="relative z-10 w-full">
        <div className="hidden text-center md:block">
          <h1 className="text-2xl font-bold underline">Add a Vendor</h1>
          <h6 className="font-Be_Vietnam_Pro text-xs font-normal">
            Create a new vendor profile
          </h6>
          <div className="my-8 flex items-center justify-center gap-3 text-left md:my-16">
            <div className="flex h-14 w-1 flex-col rounded-full border-none">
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
            <div className="font-Be_Vietnam_Pro flex flex-col items-start gap-3">
              <div
                className={`flex cursor-pointer items-center gap-1 ${
                  currentStep === 1 ? "text-white" : "text-[#969BA0]"
                }`}
                onClick={() => setCurrentStep(1)}
              >
                <BookText
                  size={15}
                  color={currentStep === 1 ? "#FFF" : "#969BA0"}
                />
                <h6 className="text-xs font-normal">Vendor Details</h6>
              </div>
              <div
                className={`flex cursor-pointer items-center gap-1 ${
                  currentStep === 2 ? "text-white" : "text-[#a0a3a6]"
                }`}
                onClick={() => setCurrentStep(2)}
              >
                <BookText
                  size={15}
                  color={currentStep === 2 ? "#FFF" : "#a0a3a6"}
                />
                <h6 className="text-xs font-normal">Finance Info</h6>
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
    <div className="px-4 py-4 lg:px-28">
      <p className="text-right text-xs font-normal">Step 1 of 2</p>
      <h1 className="mt-8 text-3xl font-extrabold">Vendor Details</h1>
      <p className="mt-1 text-xs font-normal">
        Provide specific vendor information
      </p>
      <form className="font-Be_Vietnam_Pro my-12 flex flex-col gap-4 md:w-[90%] lg:w-[70%]">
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
            className="mt-1 w-full rounded-lg border border-[#F1F1F3] bg-[#FCFCFD] px-4 py-3 text-xs focus:outline-none focus:ring-1 focus:ring-[#F1F1F3]"
          />
        </div>
        <div>
          <label htmlFor="email" className="block text-base font-semibold">
            Email Address
            <span className="text-xs font-normal"> (optional)</span>
          </label>
          <input
            type="text"
            name="email"
            value={formData.email}
            onChange={handleInputChange}
            placeholder="Please Enter Email Address"
            className="mt-1 w-full rounded-lg border border-[#F1F1F3] bg-[#FCFCFD] px-4 py-3 text-xs focus:outline-none focus:ring-1 focus:ring-[#F1F1F3]"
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
            <div className="mt-1 w-full rounded-lg border border-[#F1F1F3] bg-[#FCFCFD] px-4 py-3 text-xs text-gray-400">
              Loading services...
            </div>
          ) : (
            <select
              id="service_ids"
              name="service_ids"
              value={formData.service_ids?.[0] ?? ""}
              onChange={handleServiceChange}
              className="mt-1 w-full rounded-lg border border-[#F1F1F3] bg-[#FCFCFD] px-4 py-3 text-xs focus:outline-none focus:ring-1 focus:ring-[#F1F1F3]"
            >
              <option value="" disabled>
                Select Service
              </option>
              {services.map(service => (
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
                onChange={e => setNewServiceName(e.target.value)}
                placeholder="Enter new service name"
                className="rounded border px-2 py-1 text-xs"
                required
              />
              <button
                type="button"
                className="rounded bg-primary px-4 py-1 text-xs text-white"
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
                      setServices(prev => [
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
          className="mt-16 flex cursor-pointer items-center justify-center gap-2 bg-primary px-20 py-2 text-xs font-semibold text-[#FFF] transition-colors duration-300 hover:bg-purple-950 md:w-[50%]"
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
          setCountryOptions(data.map(c => c.name));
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
    <div className="px-4 py-4 lg:px-28">
      <div className="flex items-center justify-between md:hidden">
        <button
          className="cursor-pointer rounded-md bg-primary px-3 py-2 text-xs font-semibold text-[#FFF] transition-colors duration-300 hover:bg-[#90afbd]"
          onClick={prevStep}
        >
          Back
        </button>
        <p className="text-right text-xs font-normal">Step 2 of 2</p>
      </div>
      <p className="hidden text-right text-xs font-normal md:block">
        Step 2 of 2
      </p>
      <h1 className="mt-8 text-3xl font-extrabold">Finance Information</h1>
      <p className="mt-1 text-xs font-normal">Add Vendor Payment Details</p>
      <form
        onSubmit={handleSubmit}
        className="font-Be_Vietnam_Pro my-12 flex flex-col gap-4"
      >
        <div>
          <h6 className="mb-3 text-xs font-semibold text-[#656567]">
            Payment Terms
          </h6>
          <h2 className="font-semibold">Payment Timing</h2>
          <div className="mt-2 flex space-x-2">
            <button
              type="button"
              className={`smallestText flex items-center justify-center gap-1 rounded-lg px-2 py-2 md:text-sm ${
                paymentTiming === "BEFORE"
                  ? "border border-primary bg-primary/10 text-primary"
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
              className={`smallestText flex items-center justify-center gap-1 rounded-lg px-2 py-2 md:text-sm ${
                paymentTiming === "AFTER"
                  ? "border border-primary bg-primary/10 text-primary"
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
          <div className="flex flex-col items-center justify-between gap-8 md:flex-row">
            {/* Number of Days */}
            <div className="w-full md:w-1/2 md:pr-2">
              <label
                htmlFor="numberOfDays"
                className="mb-2 block font-semibold"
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
                  className="flex-grow rounded-l border border-[#8080808C] bg-transparent p-2 text-xs"
                  min="0"
                />
                <span className="flex items-center rounded-r border border-l-0 bg-transparent px-3 py-2 text-xs">
                  Days
                </span>
              </div>
            </div>

            {/* Percentage Due */}
            <div className="w-full md:w-1/2 md:pl-2">
              <label
                htmlFor="percentageDue"
                className="mb-2 block font-semibold"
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
                  className="flex-grow rounded-l border border-[#8080808C] bg-transparent p-2 text-xs"
                  min="0"
                  max="100"
                />
                <span className="flex items-center rounded-r border border-l-0 bg-transparent px-3 py-2 text-xs">
                  %
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Payment Method */}
        <div className="mb-4">
          <h6 className="mb-3 text-xs font-semibold text-[#656567]">
            Payment Method
          </h6>
          <label className="mb-2 block font-semibold">Payment Method</label>
          <div className="relative">
            <select
              id="payment_method"
              name="payment_method"
              title="Payment Method"
              value={formData.payment_method}
              onChange={handleInputChange}
              className="w-full rounded-lg border bg-[#FCFCFD] px-2 py-3 text-xs"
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
          <h6 className="mb-3 text-xs font-semibold text-[#656567]">
            Banking Details
          </h6>
          <div className="mb-4">
            <label className="mb-2 block font-semibold">Country</label>
            <div className="relative">
              <label htmlFor="country" className="sr-only">
                Country
              </label>
              {countryLoading ? (
                <div className="w-full rounded-lg border bg-[#FCFCFD] px-2 py-3 text-xs text-gray-400">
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
                    className="w-full appearance-none rounded-lg border bg-[#FCFCFD] px-2 py-3 text-xs"
                  >
                    <option value="" disabled>
                      Please select
                    </option>
                    {countryOptions.map(name => (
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
            <label className="mb-2 block font-semibold">Bank Name</label>
            <label htmlFor="bank_name" className="sr-only">
              Bank Name
            </label>
            <input
              type="text"
              name="bank_name"
              placeholder="Please enter"
              value={formData.bank_name}
              onChange={handleInputChange}
              className="w-full rounded-lg border bg-[#FCFCFD] px-2 py-3 text-xs"
            />
          </div>

          <div className="mb-4">
            <label className="mb-2 block font-semibold">Account Number</label>
            <label htmlFor="account_number" className="sr-only">
              Account Number
            </label>
            <input
              type="text"
              name="account_number"
              placeholder="Please enter"
              value={formData.account_number}
              onChange={handleInputChange}
              className="w-full rounded-lg border bg-[#FCFCFD] px-2 py-3 text-xs"
            />
          </div>

          <div className="mb-4">
            <h6 className="mb-3 text-xs font-semibold text-[#656567]">
              Mobile Money (optional)
            </h6>
            <div className="mb-4">
              <label
                htmlFor="mobile_network"
                className="mb-2 block font-semibold"
              >
                Network <span className="text-xs font-normal">(optional)</span>
              </label>
              <input
                type="text"
                name="mobile_network"
                placeholder="Please enter"
                value={formData.mobile_network ?? ""}
                onChange={handleInputChange}
                className="w-full rounded-lg border bg-[#FCFCFD] px-2 py-3 text-xs"
              />
            </div>
            <div className="mb-4">
              <label htmlFor="mobile_code" className="mb-2 block font-semibold">
                Mobile Money Code{" "}
                <span className="text-xs font-normal">(optional)</span>
              </label>
              <input
                type="text"
                name="mobile_code"
                placeholder="Please enter"
                value={formData.mobile_code ?? ""}
                onChange={handleInputChange}
                className="w-full rounded-lg border bg-[#FCFCFD] px-2 py-3 text-xs"
              />
            </div>
          </div>
        </div>

        <div className="flex items-center justify-center">
          <button
            type="submit"
            className="mt-16 flex cursor-pointer items-center justify-center gap-2 bg-primary px-12 py-2 text-xs font-semibold text-[#FFF] transition-colors duration-300 hover:bg-purple-950 md:w-[50%]"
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
