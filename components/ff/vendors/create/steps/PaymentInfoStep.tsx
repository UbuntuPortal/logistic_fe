"use client";

import { useState, useEffect, useCallback } from "react";
import {
  CreditCard,
  Clock,
  Percent,
  MapPin,
  Building,
  Smartphone,
} from "lucide-react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { useSession } from "next-auth/react";

export interface PaymentInfo {
  payment_timing?: "BEFORE" | "AFTER" | string;
  days_due: string;
  percentage_due: string;
  payment_method?: "BANK" | "MOBILE_MONEY" | "BOTH";
  country: string;
  bank_name: string;
  account_number: string;
  mobile_network?: string;
  mobile_code?: string;
}

interface PaymentInfoStepProps {
  data: PaymentInfo;
  onDataChange: (data: PaymentInfo) => void;
  onValidationChange: (isValid: boolean) => void;
}

export default function PaymentInfoStep({
  data,
  onDataChange,
  onValidationChange,
}: PaymentInfoStepProps) {
  const { data: session } = useSession();
  const [countries, setCountries] = useState<string[]>([]);
  const [countriesLoading, setCountriesLoading] = useState(true);

  useEffect(() => {
    const fetchCountries = async () => {
      setCountriesLoading(true);
      const token = session?.user?.accessToken;
      if (!token) {
        toast.error("Authentication required to fetch countries.");
        setCountriesLoading(false);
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
        const countryData: { name: string }[] = await response.json();
        if (Array.isArray(countryData)) {
          setCountries(countryData.map(c => c.name));
        }
      } catch (error) {
        console.error("Failed to fetch countries:", error);
        toast.error("Failed to fetch countries");
      } finally {
        setCountriesLoading(false);
      }
    };
    fetchCountries();
  }, [session?.user?.accessToken]);

  const validateForm = useCallback(() => {
    const isValid =
      data.payment_timing !== undefined &&
      data.days_due !== "" &&
      data.percentage_due !== "" &&
      data.payment_method !== undefined &&
      data.country !== "" &&
      data.bank_name !== "" &&
      data.account_number !== "";
    onValidationChange(isValid);
  }, [
    data.payment_timing,
    data.days_due,
    data.percentage_due,
    data.payment_method,
    data.country,
    data.bank_name,
    data.account_number,
  ]);

  useEffect(() => {
    validateForm();
  }, [validateForm]);

  const handleChange = (field: keyof PaymentInfo, value: string) => {
    onDataChange({ ...data, [field]: value });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <CreditCard className="h-5 w-5 text-primary" />
          <h2 className="text-xl font-semibold">Payment Information</h2>
        </div>
        <p className="text-gray-600">
          Configure payment terms and banking details
        </p>
      </div>

      {/* Payment Terms */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-4 w-4" />
            Payment Terms
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Payment Timing */}
          <div className="space-y-2">
            <Label>Payment Timing *</Label>
            <div className="flex gap-4">
              <Button
                type="button"
                variant={
                  data.payment_timing === "BEFORE" ? "default" : "outline"
                }
                onClick={() => handleChange("payment_timing", "BEFORE")}
                className="flex-1"
              >
                Before Service
              </Button>
              <Button
                type="button"
                variant={
                  data.payment_timing === "AFTER" ? "default" : "outline"
                }
                onClick={() => handleChange("payment_timing", "AFTER")}
                className="flex-1"
              >
                After Service
              </Button>
            </div>
          </div>

          {/* Days Due and Percentage */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="days-due" className="flex items-center gap-2">
                <Clock className="h-4 w-4" />
                Number of Days *
              </Label>
              <div className="flex">
                <Input
                  id="days-due"
                  type="number"
                  placeholder="Enter days"
                  value={data.days_due}
                  onChange={e => handleChange("days_due", e.target.value)}
                  className="rounded-r-none border-r-0"
                  min="0"
                />
                <div className="flex items-center rounded-r-lg border border-l-0 border-gray-300 bg-gray-50 px-3 py-2 text-sm text-gray-600">
                  Days
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="percentage-due"
                className="flex items-center gap-2"
              >
                <Percent className="h-4 w-4" />
                Percentage Due *
              </Label>
              <div className="flex">
                <Input
                  id="percentage-due"
                  type="number"
                  placeholder="Enter percentage"
                  value={data.percentage_due}
                  onChange={e => handleChange("percentage_due", e.target.value)}
                  className="rounded-r-none border-r-0"
                  min="0"
                  max="100"
                />
                <div className="flex items-center rounded-r-lg border border-l-0 border-gray-300 bg-gray-50 px-3 py-2 text-sm text-gray-600">
                  %
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Payment Method */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CreditCard className="h-4 w-4" />
            Payment Method
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="payment-method">Payment Method *</Label>
            <Select
              value={data.payment_method}
              onValueChange={value => handleChange("payment_method", value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select payment method" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="BANK">Bank Transfer</SelectItem>
                <SelectItem value="MOBILE_MONEY">Mobile Money</SelectItem>
                <SelectItem value="BOTH">Both</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Banking Details */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Building className="h-4 w-4" />
            Banking Details
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {/* Country */}
            <div className="space-y-2">
              <Label htmlFor="country" className="flex items-center gap-2">
                <MapPin className="h-4 w-4" />
                Country *
              </Label>
              {countriesLoading ? (
                <div className="w-full rounded-lg border border-gray-300 bg-gray-50 px-4 py-3 text-sm text-gray-400">
                  Loading countries...
                </div>
              ) : (
                <Select
                  value={data.country}
                  onValueChange={value => handleChange("country", value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select country" />
                  </SelectTrigger>
                  <SelectContent>
                    {countries.map(country => (
                      <SelectItem key={country} value={country}>
                        {country}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>

            {/* Bank Name */}
            <div className="space-y-2">
              <Label htmlFor="bank-name" className="flex items-center gap-2">
                <Building className="h-4 w-4" />
                Bank Name *
              </Label>
              <Input
                id="bank-name"
                type="text"
                placeholder="Enter bank name"
                value={data.bank_name}
                onChange={e => handleChange("bank_name", e.target.value)}
              />
            </div>

            {/* Account Number */}
            <div className="space-y-2 md:col-span-2">
              <Label
                htmlFor="account-number"
                className="flex items-center gap-2"
              >
                <CreditCard className="h-4 w-4" />
                Account Number *
              </Label>
              <Input
                id="account-number"
                type="text"
                placeholder="Enter account number"
                value={data.account_number}
                onChange={e => handleChange("account_number", e.target.value)}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Mobile Money (Optional) */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Smartphone className="h-4 w-4" />
            Mobile Money (Optional)
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="mobile-network">Network</Label>
              <Input
                id="mobile-network"
                type="text"
                placeholder="Enter mobile network"
                value={data.mobile_network || ""}
                onChange={e => handleChange("mobile_network", e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="mobile-code">Mobile Money Code</Label>
              <Input
                id="mobile-code"
                type="text"
                placeholder="Enter mobile money code"
                value={data.mobile_code || ""}
                onChange={e => handleChange("mobile_code", e.target.value)}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Validation Summary */}
      <div className="rounded-lg bg-blue-50 p-4">
        <h4 className="font-medium text-blue-900">Required Information</h4>
        <ul className="mt-2 space-y-1 text-sm text-blue-700">
          <li
            className={`flex items-center gap-2 ${data.payment_timing ? "line-through opacity-60" : ""}`}
          >
            <div
              className={`h-2 w-2 rounded-full ${data.payment_timing ? "bg-green-500" : "bg-blue-500"}`}
            />
            Payment timing
          </li>
          <li
            className={`flex items-center gap-2 ${data.days_due ? "line-through opacity-60" : ""}`}
          >
            <div
              className={`h-2 w-2 rounded-full ${data.days_due ? "bg-green-500" : "bg-blue-500"}`}
            />
            Days due
          </li>
          <li
            className={`flex items-center gap-2 ${data.percentage_due ? "line-through opacity-60" : ""}`}
          >
            <div
              className={`h-2 w-2 rounded-full ${data.percentage_due ? "bg-green-500" : "bg-blue-500"}`}
            />
            Percentage due
          </li>
          <li
            className={`flex items-center gap-2 ${data.payment_method ? "line-through opacity-60" : ""}`}
          >
            <div
              className={`h-2 w-2 rounded-full ${data.payment_method ? "bg-green-500" : "bg-blue-500"}`}
            />
            Payment method
          </li>
          <li
            className={`flex items-center gap-2 ${data.country && data.bank_name && data.account_number ? "line-through opacity-60" : ""}`}
          >
            <div
              className={`h-2 w-2 rounded-full ${data.country && data.bank_name && data.account_number ? "bg-green-500" : "bg-blue-500"}`}
            />
            Banking details
          </li>
        </ul>
      </div>
    </div>
  );
}
