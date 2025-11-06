"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  SelectSeparator,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { useSession } from "next-auth/react";
import { toast } from "sonner";
import { Building2, Check, Globe, Mail, Users } from "lucide-react";
import { cn } from "@/lib/utils";
import { AFRICAN_COUNTRIES as countries } from "@/constants/countries";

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

// Countries list is imported from constants/countries.ts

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
  const [countrySearch, setCountrySearch] = useState("");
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

  // Generate dummy data for testing
  const generateDummyData = (country: string): FreightForwarder[] => {
    const baseData = {
      KE: [
        // Kenya
        {
          id: "ff-ke-001",
          company_name: "Nairobi Logistics Ltd",
          email: "info@nairobilogistics.com",
          company_website: "https://nairobilogistics.com",
          company_logo:
            "https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=100&h=100&fit=crop&crop=face",
          address: "Mombasa Road, Nairobi, Kenya",
          phone: "+254 700 123 456",
          country: "KE",
          role: "freight_forwarder",
          rating: 4.8,
          verified: true,
          document: null,
          full_name: null,
        },
        {
          id: "ff-ke-002",
          company_name: "East Africa Freight Services",
          email: "contact@eafreight.co.ke",
          company_website: "https://eafreight.co.ke",
          company_logo:
            "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face",
          address: "Industrial Area, Nairobi, Kenya",
          phone: "+254 722 987 654",
          country: "KE",
          role: "freight_forwarder",
          rating: 4.5,
          verified: true,
          document: null,
          full_name: null,
        },
        {
          id: "ff-ke-003",
          company_name: "Coastal Cargo Express",
          email: "operations@coastalcargo.com",
          company_website: "https://coastalcargo.com",
          company_logo: null,
          address: "Mombasa Port, Mombasa, Kenya",
          phone: "+254 741 555 123",
          country: "KE",
          role: "freight_forwarder",
          rating: 4.2,
          verified: false,
          document: null,
          full_name: null,
        },
      ],
      GH: [
        // Ghana
        {
          id: "ff-gh-001",
          company_name: "Gold Coast Logistics",
          email: "info@goldcoastlogistics.gh",
          company_website: "https://goldcoastlogistics.gh",
          company_logo:
            "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face",
          address: "Tema Port, Accra, Ghana",
          phone: "+233 24 123 4567",
          country: "GH",
          role: "freight_forwarder",
          rating: 4.7,
          verified: true,
          document: null,
          full_name: null,
        },
        {
          id: "ff-gh-002",
          company_name: "West Africa Shipping Co",
          email: "contact@wascgh.com",
          company_website: "https://wascgh.com",
          company_logo:
            "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop&crop=face",
          address: "Airport City, Accra, Ghana",
          phone: "+233 55 789 0123",
          country: "GH",
          role: "freight_forwarder",
          rating: 4.3,
          verified: true,
          document: null,
          full_name: null,
        },
        {
          id: "ff-gh-003",
          company_name: "Ashanti Express Freight",
          email: "hello@ashantiexpress.com",
          company_website: null,
          company_logo: null,
          address: "Kumasi, Ghana",
          phone: "+233 20 456 7890",
          country: "GH",
          role: "freight_forwarder",
          rating: 3.9,
          verified: false,
          document: null,
          full_name: null,
        },
      ],
      ZA: [
        // South Africa
        {
          id: "ff-za-001",
          company_name: "Cape Town Freight Solutions",
          email: "info@ctfreight.co.za",
          company_website: "https://ctfreight.co.za",
          company_logo:
            "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=100&h=100&fit=crop&crop=face",
          address: "V&A Waterfront, Cape Town, South Africa",
          phone: "+27 21 123 4567",
          country: "ZA",
          role: "freight_forwarder",
          rating: 4.9,
          verified: true,
          document: null,
          full_name: null,
        },
        {
          id: "ff-za-002",
          company_name: "Johannesburg Logistics Hub",
          email: "operations@jhblogistics.com",
          company_website: "https://jhblogistics.com",
          company_logo:
            "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=100&h=100&fit=crop&crop=face",
          address: "OR Tambo International Airport, Johannesburg, South Africa",
          phone: "+27 11 987 6543",
          country: "ZA",
          role: "freight_forwarder",
          rating: 4.6,
          verified: true,
          document: null,
          full_name: null,
        },
        {
          id: "ff-za-003",
          company_name: "Durban Port Forwarders",
          email: "info@durbanport.co.za",
          company_website: "https://durbanport.co.za",
          company_logo:
            "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face",
          address: "Durban Port, Durban, South Africa",
          phone: "+27 31 555 1234",
          country: "ZA",
          role: "freight_forwarder",
          rating: 4.4,
          verified: true,
          document: null,
          full_name: null,
        },
        {
          id: "ff-za-004",
          company_name: "Rainbow Nation Cargo",
          email: "support@rainbowcargo.africa",
          company_website: null,
          company_logo: null,
          address: "Port Elizabeth, South Africa",
          phone: "+27 41 333 2222",
          country: "ZA",
          role: "freight_forwarder",
          rating: 4.1,
          verified: false,
          document: null,
          full_name: null,
        },
      ],
      EG: [
        // Egypt
        {
          id: "ff-eg-001",
          company_name: "Suez Canal Logistics",
          email: "info@suezlogistics.eg",
          company_website: "https://suezlogistics.eg",
          company_logo:
            "https://images.unsplash.com/photo-1560250097-0b93528c311a?w=100&h=100&fit=crop&crop=face",
          address: "Suez Canal Economic Zone, Egypt",
          phone: "+20 10 1234 5678",
          country: "EG",
          role: "freight_forwarder",
          rating: 4.8,
          verified: true,
          document: null,
          full_name: null,
        },
        {
          id: "ff-eg-002",
          company_name: "Cairo International Freight",
          email: "operations@cairofreight.com",
          company_website: "https://cairofreight.com",
          company_logo:
            "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face",
          address: "Cairo International Airport, Egypt",
          phone: "+20 12 9876 5432",
          country: "EG",
          role: "freight_forwarder",
          rating: 4.5,
          verified: true,
          document: null,
          full_name: null,
        },
      ],
      RW: [
        // Rwanda
        {
          id: "ff-rw-001",
          company_name: "Kigali Express Logistics",
          email: "info@kigaliexpress.rw",
          company_website: "https://kigaliexpress.rw",
          company_logo:
            "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=100&h=100&fit=crop&crop=face",
          address: "Kigali Logistics Platform, Rwanda",
          phone: "+250 788 123 456",
          country: "RW",
          role: "freight_forwarder",
          rating: 4.6,
          verified: true,
          document: null,
          full_name: null,
        },
        {
          id: "ff-rw-002",
          company_name: "Land of Thousand Hills Cargo",
          email: "cargo@lothcargo.rw",
          company_website: null,
          company_logo: null,
          address: "Gatuna Border, Rwanda",
          phone: "+250 722 987 654",
          country: "RW",
          role: "freight_forwarder",
          rating: 4.2,
          verified: false,
          document: null,
          full_name: null,
        },
      ],
    };

    return baseData[country as keyof typeof baseData] || [];
  };

  // Fetch freight forwarders when country changes
  useEffect(() => {
    if (!data.selectedCountry) {
      setFreightForwarders([]);
      return;
    }

    const fetchData = async () => {
      setIsLoading(true);

      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 800));

      try {
        // Use dummy data for now, but keep the API structure for later
        const dummyData = generateDummyData(data.selectedCountry);
        setFreightForwarders(dummyData);

        // Uncomment below when ready to use real API
        /*
        if (session.data?.user?.accessToken) {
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
        }
        */
      } catch (error) {
        console.error("Error:", error);
        setFreightForwarders([]);
        toast.error("Failed to load freight forwarders");
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [data.selectedCountry]);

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
            {/* Make the dropdown shorter and scrollable, and add a small search input */}
            <SelectContent className="max-h-60">
              <div className="sticky top-0 z-10 border-b border-muted bg-popover/80 px-3 py-2 backdrop-blur-sm">
                <input
                  type="text"
                  value={countrySearch}
                  onChange={e => setCountrySearch(e.target.value)}
                  placeholder="Search country..."
                  className="w-full rounded-md border bg-background px-2 py-1 text-sm outline-none placeholder:text-muted-foreground"
                />
              </div>
              <SelectSeparator />
              {countries
                .filter(
                  c =>
                    c.name
                      .toLowerCase()
                      .includes(countrySearch.toLowerCase()) ||
                    c.code.toLowerCase().includes(countrySearch.toLowerCase())
                )
                .map(country => (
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
