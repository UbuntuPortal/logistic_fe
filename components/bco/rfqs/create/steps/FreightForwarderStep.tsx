"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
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
import useSWR from "swr";
import { toast } from "sonner";
import { Building2, Check, Globe, Mail, Users } from "lucide-react";
import { cn } from "@/lib/utils";
import { countries } from "@/lib/countries";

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

type FreightForwarderApiUser = {
  id?: string | null;
  pk?: string | null;
  user_id?: string | null;
  username?: string | null;
  company_name?: string | null;
  company_website?: string | null;
  company_logo?: string | null;
  address?: string | null;
  phone?: string | null;
  country?: string | null;
  email?: string | null;
  role?: string | null;
};

interface FreightForwarderStepProps {
  data: FFSelectionInfo;
  onDataChange: (data: FFSelectionInfo) => void;
  onValidationChange?: (isValid: boolean) => void;
}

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
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 4;
  const session = useSession();

  const fetcher = (url: string) =>
    fetch(url, {
      headers: {
        Authorization: `Bearer ${session.data?.user?.accessToken}`,
      },
    }).then(res => res.json());

  const { data: ffListRaw, error: ffError } = useSWR<FreightForwarderApiUser[]>(
    `${process.env.NEXT_PUBLIC_AUTH_API_URL}/auth/freight-forwarders/`,
    fetcher
  );

  const swrIsLoading = !ffListRaw && !ffError;

  const handleCountryChange = (countryCode: string) => {
    onDataChange({
      selectedCountry: countryCode,
      freightForwarders: [],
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

  useEffect(() => {
    if (session.data?.user?.country && !data.selectedCountry) {
      onDataChange({
        selectedCountry: session.data.user.country,
        freightForwarders: [],
      });
    }
  }, [session.data?.user?.country, data.selectedCountry, onDataChange]);

  const fetchedFFs = useMemo<FreightForwarder[]>(() => {
    if (!ffListRaw || !Array.isArray(ffListRaw)) return [];
    return ffListRaw
      .filter(u => u.role === "freight_forwarder")
      .map((u, idx) => ({
        id: u.id || u.pk || u.user_id || `${u.username || "ff"}-${idx}`,
        company_name: u.company_name || u.username || null,
        email: u.email || null,
        company_website: u.company_website || null,
        company_logo: u.company_logo || null,
        address: u.address || null,
        phone: u.phone || null,
        country: u.country || null,
        role: u.role || null,
        rating: undefined,
        verified: undefined,
      }));
  }, [ffListRaw]);

  useEffect(() => {
    if (!data.selectedCountry) {
      setFreightForwarders([]);
      setCurrentPage(1);
      return;
    }

    setIsLoading(swrIsLoading);

    try {
      const filtered = fetchedFFs.filter(
        ff => ff.country === data.selectedCountry
      );
      setFreightForwarders(filtered);
      // Reset to first page when country changes / list updates
      setCurrentPage(1);
    } catch (error) {
      console.error("Error mapping freight forwarders:", error);
      setFreightForwarders([]);
      if (ffError) toast.error("Failed to load freight forwarders");
    }
  }, [data.selectedCountry, fetchedFFs, swrIsLoading, ffError]);

  // Clamp current page if freightForwarders length changes
  useEffect(() => {
    const totalPages = Math.max(
      1,
      Math.ceil(freightForwarders.length / itemsPerPage)
    );
    if (currentPage > totalPages) setCurrentPage(1);
  }, [freightForwarders.length, currentPage]);

  useEffect(() => {
    const selectedCount = (data.freightForwarders || []).length;
    const isValid =
      data.selectedCountry !== "" && selectedCount >= MIN_SELECTION;
    onValidationChange?.(isValid);
  }, [data.selectedCountry, data.freightForwarders, onValidationChange]);

  return (
    <div className="space-y-6">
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
        <div className="space-y-2">
          <Label>Select Country</Label>
          <Select
            value={data.selectedCountry}
            onValueChange={handleCountryChange}
          >
            <SelectTrigger className="max-w-md">
              <SelectValue placeholder="Select Country" />
            </SelectTrigger>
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

        {data.selectedCountry && (
          <div className="space-y-4">
            {isLoading ? (
              <div className="flex items-center justify-center py-8">
                <div className="text-muted-foreground">
                  Loading freight forwarders...
                </div>
              </div>
            ) : freightForwarders.length > 0 ? (
              <>
                <div className="grid gap-4 md:grid-cols-2">
                  {freightForwarders
                    .slice(
                      (currentPage - 1) * itemsPerPage,
                      currentPage * itemsPerPage
                    )
                    .map(ff => (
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
                            <div className="relative">
                              {ff.company_logo ? (
                                <Image
                                  src={ff.company_logo}
                                  alt={ff.company_name || "Company logo"}
                                  width={48}
                                  height={48}
                                  className="h-12 w-12 rounded-full object-cover"
                                />
                              ) : (
                                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 font-semibold text-primary">
                                  {getAvatarFallback(ff.company_name)}
                                </div>
                              )}

                              {isSelected(ff.id) && (
                                <div className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-white">
                                  <Check className="h-3 w-3" />
                                </div>
                              )}

                              {ff.verified && (
                                <div className="absolute -bottom-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-green-500 text-white">
                                  <Check className="h-2.5 w-2.5" />
                                </div>
                              )}
                            </div>

                            <div className="min-w-0 flex-1">
                              <div className="flex items-start justify-between">
                                <h4 className="truncate text-sm font-semibold">
                                  {ff.company_name ||
                                    `Freight Forwarder ${ff.id}`}
                                </h4>
                                {ff.rating && (
                                  <Badge
                                    variant="outline"
                                    className="ml-2 text-xs"
                                  >
                                    ⭐ {ff.rating.toFixed(1)}
                                  </Badge>
                                )}
                              </div>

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
                                    <span className="truncate">
                                      {ff.address}
                                    </span>
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                </div>

                {/* Pagination controls */}
                <div className="mt-4 flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                      disabled={currentPage === 1}
                    >
                      Prev
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        setCurrentPage(p =>
                          Math.min(
                            p + 1,
                            Math.max(
                              1,
                              Math.ceil(freightForwarders.length / itemsPerPage)
                            )
                          )
                        )
                      }
                      disabled={
                        currentPage >=
                        Math.ceil(freightForwarders.length / itemsPerPage)
                      }
                    >
                      Next
                    </Button>
                  </div>

                  <div className="flex items-center space-x-1">
                    {Array.from(
                      {
                        length: Math.max(
                          1,
                          Math.ceil(freightForwarders.length / itemsPerPage)
                        ),
                      },
                      (_, i) => i + 1
                    ).map(page => (
                      <Button
                        key={page}
                        size="sm"
                        variant={page === currentPage ? "default" : "ghost"}
                        className="h-7 w-7 p-0 text-xs"
                        onClick={() => setCurrentPage(page)}
                      >
                        {page}
                      </Button>
                    ))}
                  </div>
                </div>
              </>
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
