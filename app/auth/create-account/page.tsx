"use client";

import Image from "next/image";
// ipmort Link from "next/link";
import { useState } from "react";
// import {ChevronDown} from "lucide-react";
import ff from "../assets/ff.svg";
import bco from "../assets/bco.svg";
import lsp from "../assets/lsp.svg";
import Ubuntu from "../assets/Ubuntu Portal Logo.svg";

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
      {/* Header */}
      <div>
        <Image
          src={Ubuntu}
          alt=""
          className="mx-auto w-32 sm:w-36 lg:w-40 h-auto"
        />
      </div>

      {/* Main card */}
      <div className="mx-auto max-w-[90%] sm:max-w-[85%] lg:max-w-xl bg-[#C0DBFB2B] rounded-3xl shadow-sm p-4 sm:p-6 lg:p-8">
        {/* Header section */}
        <div className="text-center mb-6 sm:mb-8">
          <h1 className="text-[#262626] text-[20px] font-bold mb-2 ">
            Create Your Account
          </h1>
          <p className="text-[#4C4C4D] text-sm font-normal">
            Select An Option below to get started
          </p>

          <p className="text-[#0A0B0A99] font-medium text-sm">
            I &apos;m sigining up as a:
          </p>
        </div>

        {/* Account Types Section */}
        <div className="mb-4 sm:mb-6">
          <div className="space-y-2 sm:space-y-3">
            {accountTypes.map((type) => (
              <label
                key={type.id}
                className={`flex items-start p-3 sm:p-4 rounded-xl border-2 cursor-pointer transition-colors ${
                  selectedType === type.id
                    ? `border-blue-200 bg-blue-50`
                    : `border-gray-200 hover:border-gray-300`
                }`}
              ></label>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
