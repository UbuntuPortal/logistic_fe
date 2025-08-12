"use client";

import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { useSession } from "next-auth/react";
import { toast } from "sonner";

export type FFSelectionInfo = {
  selectedCountry: string;
  freightForwarder: string;
};

type Country = {
  company_name: string | null;
  company_website: string | null;
  country: string | null;
  email: string | null;
  id: string;
  role: string | null;
};

interface FreightForwarderStepProps {
  data: FFSelectionInfo;
  onDataChange: (data: FFSelectionInfo) => void;
  onValidationChange: (isValid: boolean) => void;
}

const countries = [
  { code: "KE", name: "Kenya" },
  { code: "GH", name: "Ghana" },
  { code: "ZA", name: "South Africa" },
  { code: "EG", name: "Egypt" },
  { code: "RW", name: "Rwanda" },
];

export default function FreightForwarderStep({
  data,
  onDataChange,
  onValidationChange,
}: FreightForwarderStepProps) {
  const [ffCountry, setFfCountry] = useState<Country[]>([]);
  const [userCountry, setUserCountry] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const session = useSession();

  const updateField = useCallback(
    (field: keyof FFSelectionInfo, value: string) => {
      const updatedData = {
        ...data,
        [field]: value,
      };
      onDataChange(updatedData);
    },
    [data, onDataChange]
  );

  const handleCountryChange = (countryCode: string) => {
    updateField("selectedCountry", countryCode);
    // Reset freight forwarder selection when country changes
    updateField("freightForwarder", "");
  };

  const getCountryName = (code: string) => {
    const country = countries.find(c => c.code === code);
    return country ? country.name : code;
  };

  const getSortedCountries = () => {
    const userCountryObj = countries.find(c => c.code === userCountry);
    const otherCountries = countries.filter(c => c.code !== userCountry);
    return userCountryObj ? [userCountryObj, ...otherCountries] : countries;
  };

  const getSelectedFreightForwarder = () => {
    return ffCountry.find(ff => ff.id === data.freightForwarder);
  };

  // Initialize user's country
  useEffect(() => {
    if (session.data?.user?.country) {
      const userCountryCode = session.data.user.country;
      setUserCountry(userCountryCode);

      // Set default country if not already set
      if (!data.selectedCountry) {
        updateField("selectedCountry", userCountryCode);
      }
    }
  }, [session, data.selectedCountry, updateField]);

  // Fetch freight forwarders when country changes
  useEffect(() => {
    async function fetchFreightForwarders() {
      const d = data;
      if (!d.selectedCountry || !session.data?.user?.accessToken) return;

      setIsLoading(true);
      try {
        const country = encodeURIComponent(d?.selectedCountry);
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_AUTH_API_URL}/auth/freight-forwarders/?country=${country}`,
          {
            method: "GET",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${session.data.user.accessToken}`,
            },
          }
        );

        if (!response.ok) {
          throw new Error("Failed to fetch freight forwarders");
        }

        const data = await response.json();
        setFfCountry(data);
      } catch (error) {
        console.error("Error fetching freight forwarders:", error);
        toast.error("Failed to load freight forwarders", {
          description: "Please try again later.",
        });
        setFfCountry([]);
      } finally {
        setIsLoading(false);
      }
    }

    fetchFreightForwarders();
  }, [data.selectedCountry, session.data?.user?.accessToken]);

  // Validate selection
  useEffect(() => {
    const isValid = data.selectedCountry !== "" && data.freightForwarder !== "";
    onValidationChange(isValid);
  }, [data]);

  return (
    <div className="space-y-6">
      <div>
        <h3 className="mb-2 text-xl font-semibold">
          Freight Forwarder Selection
        </h3>
        <p className="text-muted-foreground">
          Select a country to view available freight forwarders. Your country (
          {getCountryName(userCountry)}) is shown first.
        </p>
      </div>

      <div className="space-y-6">
        {/* Country Selection */}
        <div className="space-y-2">
          <Label>Select Country</Label>
          <Select
            value={data.selectedCountry}
            onValueChange={handleCountryChange}
          >
            <SelectTrigger className="max-w-md">
              <SelectValue placeholder="Select Country" />
            </SelectTrigger>
            <SelectContent>
              {getSortedCountries().map(country => (
                <SelectItem key={country.code} value={country.code}>
                  {country.name}{" "}
                  {country.code === userCountry && "(Your Country)"}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Freight Forwarder Selection */}
        {data.selectedCountry && (
          <div className="space-y-2">
            <Label>Select Freight Forwarder</Label>
            <Select
              value={data.freightForwarder}
              onValueChange={value => updateField("freightForwarder", value)}
              disabled={isLoading}
            >
              <SelectTrigger className="max-w-lg">
                <SelectValue
                  placeholder={
                    isLoading
                      ? "Loading freight forwarders..."
                      : "Select Freight Forwarder"
                  }
                />
              </SelectTrigger>
              <SelectContent>
                {ffCountry.length > 0 ? (
                  ffCountry.map(ff => (
                    <SelectItem key={ff.id} value={ff.id}>
                      {ff.company_name || `FF ${ff.id}`}
                    </SelectItem>
                  ))
                ) : (
                  <SelectItem value="no-ff" disabled>
                    {isLoading
                      ? "Loading..."
                      : "No freight forwarders available"}
                  </SelectItem>
                )}
              </SelectContent>
            </Select>
          </div>
        )}

        {/* No Freight Forwarders Message */}
        {data.selectedCountry && !isLoading && ffCountry.length === 0 && (
          <div className="rounded-md border bg-muted/50 p-4 text-muted-foreground">
            No freight forwarders found for{" "}
            {getCountryName(data.selectedCountry)}. Please try selecting a
            different country.
          </div>
        )}

        {/* Selected Freight Forwarder Confirmation */}
        {data.freightForwarder && getSelectedFreightForwarder() && (
          <div className="rounded-md border bg-primary/10 p-4">
            <div className="font-medium text-primary">
              Selected Freight Forwarder
            </div>
            <div className="mt-1 text-primary/80">
              {getSelectedFreightForwarder()?.company_name} in{" "}
              {getCountryName(data.selectedCountry)}
            </div>
            {getSelectedFreightForwarder()?.email && (
              <div className="mt-1 text-sm text-muted-foreground">
                Contact: {getSelectedFreightForwarder()?.email}
              </div>
            )}
          </div>
        )}
      </div>

      <div className="pt-4">
        <Button variant="link" className="p-0 text-sm text-muted-foreground">
          I&apos;ll do this later
        </Button>
      </div>
    </div>
  );
}
