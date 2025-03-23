"use client";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ChevronDown, ArrowUpRight } from "lucide-react";
import Ubuntu from "../assets/Ubuntu Portal Logo.svg";
import ff from "../assets/ff.svg";
import bco from "../assets/bco.svg";
import lsp from "../assets/lsp.svg";

interface AccountType {
  id: string;
  title: string;
  description: string;
  icon: string;
}

export default function CreateAccount() {
  const [selectedType, setSelectedType] = useState<string>("");

  const accountTypes: AccountType[] = [
    {
      id: "ff",
      title: "Freight Forwarder (FF)",
      description:
        "My company provides freight forwarding services such as transportation via sea, air, or road",
      icon: ff,
    },
    {
      id: "bco",
      title: "Beneficial Cargo Owner (BCO)",
      description:
        "My company imports and/or exports goods and requires logistics services",
      icon: bco,
    },
    {
      id: "lsp",
      title: "Logistics Service Provider (LSP)",
      description:
        "My company provides logistics services such as storage, warehousing, or trucking",
      icon: lsp,
    },
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* Header - Responsive padding */}
      <div className="mx-auto py-4 sm:py-6 lg:py-8 px-4 sm:px-6">
        <Image
          src={Ubuntu}
          alt="Ubuntu Portal Logo"
          width={150}
          height={40}
          className="mx-auto w-32 sm:w-36 lg:w-40 h-auto"
        />
      </div>

      {/* Main Card - Responsive padding and width */}
      <div className="mx-auto font-Be_Vietnam_Pro max-w-[90%] sm:max-w-[85%] lg:max-w-xl bg-[#C0DBFB2B] rounded-3xl shadow-sm p-4 sm:p-6 lg:p-8">
        {/* Header Section */}
        <div className="text-center mb-6 sm:mb-8">
          <h1 className="text-xl sm:text-[40px] font-semibold text-gray-800 mb-4">
            Create Your Account
          </h1>
          <p className="text-sm sm:text-[18px] text-gray-600">
            Select An Option bellow to get started
          </p>
        </div>

        {/* Account Types Section */}
        <div className="mb-4 sm:mb-6">
          <p className="text-sm text-center sm:text-[18px] text-gray-600 mb-3 sm:mb-4">
            I&apos;m signing up as a :
          </p>

          <div className="space-y-2 sm:space-y-3">
            {accountTypes.map((type) => (
              <label
                key={type.id}
                className={`flex items-start p-3 sm:p-4 rounded-xl  cursor-pointer transition-colors
                  ${
                    selectedType === type.id
                      ? "border-blue-200 bg-blue-50"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
              >
                <input
                  type="radio"
                  name="accountType"
                  value={type.id}
                  checked={selectedType === type.id}
                  onChange={(e) => setSelectedType(e.target.value)}
                  className="sr-only"
                />
                {/* Icon - Smaller on mobile */}
                <span className="text-xl sm:text-2xl mr-3 sm:mr-4">
                  <Image
                    src={type.icon}
                    alt={type.title}
                    width={32} // Adjust size as needed
                    height={32}
                    className="mr-3 sm:mr-4 w-6 h-6 sm:w-8 sm:h-8"
                  />
                </span>
                {/* Text Content - Responsive sizes */}
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm sm:text-[20px] text-gray-800 mb-0.5">
                    {type.title}
                  </p>
                  <p className="text-xs sm:text-[13px] text-gray-600 line-clamp-2 sm:line-clamp-none">
                    {type.description}
                  </p>
                </div>
                {/* Radio Circle - Smaller on mobile */}
                <div
                  className={`ml-2 sm:ml-4 rounded-full w-4 h-4 sm:w-5 sm:h-5 border-2 flex-shrink-0 mt-1
                  ${
                    selectedType === type.id
                      ? "border-[#000000] bg-[#A5C4D4]"
                      : "border-gray-300"
                  }`}
                >
                  {selectedType === type.id && (
                    <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full m-auto" />
                  )}
                </div>
              </label>
            ))}
          </div>
        </div>

        {/* Dropdown Section */}
        <div className="mb-6">
          <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-2">
            <span className="text-red-600"> * </span>What logistics service do
            you provide?
          </label>
          <div className="relative">
            <select
              className="w-full p-2.5 sm:p-3 bg-white border rounded-lg appearance-none pr-10 
                text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Shipping Line</option>
              <option value="shipping">Shipping Company</option>
              <option value="freight">Freight Services</option>
            </select>
            <ChevronDown
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
              size={16}
            />
          </div>
        </div>

        {/* Button - Responsive padding */}
        <button
          className="w-full bg-[#A5C4D4] text-white font-bold -tracking-tighter py-2.5 sm:py-3 rounded-lg 
            text-sm sm:text-base hover:bg-blue-200 transition-colors mb-4 sm:mb-6
            active:bg-blue-300 touch-none"
        >
          Continue
        </button>

        {/* Footer Section - Responsive text */}
        <div className="p-3 text-center">
          <div className="relative w-full flex items-center justify-center gap-3 text-xs sm:text-sm text-gray-500  mb-4">
            <div className="w-1/2 h-[1px] bg-gray-500"></div>
            <span>OR</span>
            <div className="w-1/2 h-[1px] bg-gray-500"></div>
          </div>
          <Link
            href="/login"
            className="text-xs sm:text-sm text-gray-800 hover:underline active:text-gray-600"
          >
            <span className="flex flex-row items-center justify-center gap-2">
              {" "}
              Already have an account? Log in <ArrowUpRight />
            </span>
          </Link>{" "}
        </div>
      </div>

      {/* Bottom spacing for mobile */}
      <div className="h-8 sm:h-12"></div>
    </div>
  );
}
