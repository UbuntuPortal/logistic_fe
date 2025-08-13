"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { useSession } from "next-auth/react";
import { toast } from "sonner";
import { Building2, Check, Globe, Mail, Users } from "lucide-react";
import { cn } from "@/lib/utils";

export type FFSelectionInfo = {
  selectedCountry: string;
  freightForwarders: string[];
};

type FreightForwarder = {
  company_name: string | null;
  company_website: string | null;
  company_logo?: string | null;
  country: string | null;
  email: string | null;
  full_name?: string | null;
  phone?: string | null;
  id: string;
  role: string | null;
  address?: string | null;
  rating?: number;
  verified?: boolean;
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

const MIN_SELECTION = 1;
const MAX_SELECTION = 5;

export default function FreightForwarderStep({
  data,
  onDataChange,
  onValidationChange,
}: FreightForwarderStepProps) {
  const [freightForwarders, setFreightForwarders] = useState<
    FreightForwarder[]
  >([]);
  const [isLoading, setIsLoading] = useState(false);
  const session = useSession();

  // Simple handlers without useCallback to avoid dependency issues
  const handleCountryChange = (countryCode: string) => {
    onDataChange({
      selectedCountry: countryCode,
      freightForwarders: [], // Reset when country changes
    });
  };

  const toggleFreightForwarder = (ffId: string) => {
    const currentSelection = data.freightForwarders || [];
    const isSelected = currentSelection.includes(ffId);

    let newSelection: string[];

    if (isSelected) {
      newSelection = currentSelection.filter(id => id !== ffId);
    } else {
      if (currentSelection.length >= MAX_SELECTION) {
        toast.error(`Maximum ${MAX_SELECTION} freight forwarders allowed`);
        return;
      }
      newSelection = [...currentSelection, ffId];
    }

    onDataChange({
      ...data,
      freightForwarders: newSelection,
    });
  };

  // Helper functions
  const isSelected = (ffId: string) =>
    (data.freightForwarders || []).includes(ffId);

  const getSelectedFreightForwarders = () =>
    freightForwarders.filter(ff =>
      (data.freightForwarders || []).includes(ff.id)
    );

  const getCountryName = (code: string) => {
    const country = countries.find(c => c.code === code);
    return country ? country.name : code;
  };

  const getAvatarFallback = (companyName: string | null) => {
    if (!companyName) return "FF";
    return companyName
      .split(" ")
      .map(word => word[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  // Set user's country as default only once
  useEffect(() => {
    if (session.data?.user?.country && !data.selectedCountry) {
      onDataChange({
        selectedCountry: session.data.user.country,
        freightForwarders: [],
      });
    }
  }, [session.data?.user?.country]);

  // Fetch freight forwarders when country changes
  useEffect(() => {
    if (!data.selectedCountry || !session.data?.user?.accessToken) {
      setFreightForwarders([]);
      return;
    }

    const fetchData = async () => {
      setIsLoading(true);
      try {
        const country = encodeURIComponent(data.selectedCountry);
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

        if (response.ok) {
          const result = await response.json();
          setFreightForwarders(result);
        } else {
          setFreightForwarders([]);
          toast.error("Failed to load freight forwarders");
        }
      } catch (error) {
        console.error("Error:", error);
        setFreightForwarders([]);
        toast.error("Failed to load freight forwarders");
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [data.selectedCountry, session.data?.user?.accessToken]);

  // Validate selection - simple validation without complex dependencies
  useEffect(() => {
    const selectedCount = (data.freightForwarders || []).length;
    const isValid =
      data.selectedCountry !== "" && selectedCount >= MIN_SELECTION;
    onValidationChange(isValid);
  }, [data.selectedCountry, data.freightForwarders?.length]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h3 className="mb-2 text-xl font-semibold">
          Select Freight Forwarders
        </h3>
        <p className="text-muted-foreground">
          Choose {MIN_SELECTION} to {MAX_SELECTION} freight forwarders for your
          shipment.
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
              {countries.map(country => (
                <SelectItem key={country.code} value={country.code}>
                  {country.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Selection Summary */}
        {data.selectedCountry && (
          <div className="flex items-center justify-between rounded-lg border bg-muted/50 p-3">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm font-medium">
                {(data.freightForwarders || []).length} of {MAX_SELECTION}{" "}
                selected
              </span>
            </div>
            <Badge
              variant={
                (data.freightForwarders || []).length >= MIN_SELECTION
                  ? "default"
                  : "secondary"
              }
              className="text-xs"
            >
              {(data.freightForwarders || []).length >= MIN_SELECTION
                ? "Valid"
                : `Need ${MIN_SELECTION - (data.freightForwarders || []).length} more`}
            </Badge>
          </div>
        )}

        {/* Freight Forwarders Grid */}
        {data.selectedCountry && (
          <div className="space-y-4">
            {isLoading ? (
              <div className="flex items-center justify-center py-8">
                <div className="text-muted-foreground">
                  Loading freight forwarders...
                </div>
              </div>
            ) : freightForwarders.length > 0 ? (
              <div className="grid gap-4 md:grid-cols-2">
                {freightForwarders.map(ff => (
                  <Card
                    key={ff.id}
                    className={cn(
                      "cursor-pointer transition-all duration-200 hover:shadow-md",
                      isSelected(ff.id)
                        ? "bg-primary/5 ring-2 ring-primary"
                        : "hover:border-primary/50"
                    )}
                    onClick={() => toggleFreightForwarder(ff.id)}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-start gap-3">
                        {/* Avatar/Logo */}
                        <div className="relative">
                          {ff.company_logo ? (
                            <img
                              src={ff.company_logo}
                              alt={ff.company_name || "Company logo"}
                              className="h-12 w-12 rounded-full object-cover"
                            />
                          ) : (
                            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 font-semibold text-primary">
                              {getAvatarFallback(ff.company_name)}
                            </div>
                          )}

                          {/* Selection indicator */}
                          {isSelected(ff.id) && (
                            <div className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-white">
                              <Check className="h-3 w-3" />
                            </div>
                          )}

                          {/* Verified badge */}
                          {ff.verified && (
                            <div className="absolute -bottom-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-green-500 text-white">
                              <Check className="h-2.5 w-2.5" />
                            </div>
                          )}
                        </div>

                        {/* Company Info */}
                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between">
                            <h4 className="truncate text-sm font-semibold">
                              {ff.company_name || `Freight Forwarder ${ff.id}`}
                            </h4>
                            {ff.rating && (
                              <Badge variant="outline" className="ml-2 text-xs">
                                ⭐ {ff.rating.toFixed(1)}
                              </Badge>
                            )}
                          </div>

                          {/* Contact Info */}
                          <div className="mt-2 space-y-1">
                            {ff.email && (
                              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                <Mail className="h-3 w-3" />
                                <span className="truncate">{ff.email}</span>
                              </div>
                            )}

                            {ff.company_website && (
                              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                <Globe className="h-3 w-3" />
                                <span className="truncate">
                                  {ff.company_website}
                                </span>
                              </div>
                            )}

                            {ff.address && (
                              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                <Building2 className="h-3 w-3" />
                                <span className="truncate">{ff.address}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="rounded-md border bg-muted/50 p-4 text-center text-muted-foreground">
                No freight forwarders found for{" "}
                {getCountryName(data.selectedCountry)}.
                <br />
                Please try selecting a different country.
              </div>
            )}
          </div>
        )}

        {/* Selected Freight Forwarders Summary */}
        {(data.freightForwarders || []).length > 0 && (
          <div className="rounded-md border bg-primary/10 p-4">
            <div className="mb-2 font-medium text-primary">
              Selected Freight Forwarders (
              {(data.freightForwarders || []).length})
            </div>
            <div className="space-y-2">
              {getSelectedFreightForwarders().map(ff => (
                <div
                  key={ff.id}
                  className="flex items-center justify-between text-sm"
                >
                  <span className="font-medium">{ff.company_name}</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => toggleFreightForwarder(ff.id)}
                    className="h-6 px-2 text-xs text-muted-foreground hover:text-destructive"
                  >
                    Remove
                  </Button>
                </div>
              ))}
            </div>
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
