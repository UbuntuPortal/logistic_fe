"use client";

import { useSession } from "next-auth/react";
import { redirect } from "next/navigation";
import { useToast } from "@/hooks/use-toast";
import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Briefcase,
  Building2,
  Calendar,
  Check,
  FileText,
  Loader2,
  Users,
  X,
} from "lucide-react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface CompanyFormData {
  id: string | null;
  company_name: string | null;
  company_address: string | null;
  company_website: string | null;
  company_description: string | null;
  registration_number: string | null;
  tax_id_or_vat: string | null;
  industry: string | null;
  company_size: string | null;
  founded_year: string | null;
}

export default function CompanyInfo() {
  const { status } = useSession({
    required: true,
    onUnauthenticated() {
      redirect("/login");
    },
  });
  const { data: session } = useSession();
  const { toast: useToastHook } = useToast();

  const [user, setUser] = useState<CompanyFormData | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const [formData, setFormData] = useState<CompanyFormData>({
    id: null,
    company_name: null,
    company_website: null,
    company_address: null,
    company_description: null,
    registration_number: null,
    tax_id_or_vat: null,
    industry: null,
    company_size: null,
    founded_year: null,
  });

  useEffect(() => {
    const fetchProfile = async () => {
      if (!session?.user?.accessToken) return;

      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_AUTH_API_URL}/auth/company-info/`,
          {
            headers: {
              Authorization: `Bearer ${session.user.accessToken}`,
            },
          }
        );

        if (!response.ok) {
          if (response.status === 401) {
            toast.error("Session expired. Please login again.");
            redirect("/login");
            return;
          }

          const errorData = await response.json().catch(() => ({}));
          throw new Error(
            errorData.message ||
              errorData.detail ||
              "Failed to fetch company information"
          );
        }

        const data = await response.json();

        if (Array.isArray(data) && data.length === 0) {
          try {
            const createResponse = await fetch(
              `${process.env.NEXT_PUBLIC_AUTH_API_URL}/auth/company-info/`,
              {
                method: "POST",
                headers: {
                  Authorization: `Bearer ${session.user.accessToken}`,
                  "Content-Type": "application/json",
                },
              }
            );

            if (!createResponse.ok) {
              throw new Error("Failed to create company information");
            }

            const createdData = await createResponse.json();
            setFormData(createdData);
            setUser(createdData);
          } catch (createError) {
            console.error("Create company info error:", createError);
            toast.error("Failed to create company information");
          }
        } else {
          setFormData(data[0]);
          setUser(data);
        }
      } catch (error) {
        console.error("Fetch company info error:", error);
        toast.error(
          error instanceof Error
            ? error.message
            : "Failed to fetch company info"
        );
      } finally {
        setIsLoading(false);
      }
    };

    fetchProfile();
  }, [session, useToastHook]);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value || null,
    }));
  };

  const handleSelectChange = (name: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [name]: value || null,
    }));
  };

  const handleSave = async () => {
    if (!session?.user?.accessToken) return;

    setIsSaving(true);
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_AUTH_API_URL}/auth/company-info/${formData.id}/`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${session.user.accessToken}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(formData),
        }
      );

      if (!response.ok) {
        if (response.status === 401) {
          toast.error("Session expired. Please login again.");
          redirect("/login");
          return;
        }

        const errorData = await response.json().catch(() => ({}));
        throw new Error(
          errorData.message ||
            errorData.detail ||
            "Failed to update company information"
        );
      }

      const data = await response.json();
      setFormData(data);
      setUser(data);
      setIsEditing(false);
      toast.success("Company information updated successfully");
    } catch (error) {
      console.error("Company update error:", error);
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to update company information"
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    if (user) {
      setFormData(user);
    }
    setIsEditing(false);
  };

  if (status === "loading" || isLoading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="text-center">
          <Loader2 className="mx-auto mb-4 h-8 w-8 animate-spin text-primary" />
          <p className="text-gray-600">Loading company information...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-900">
            Company Information
          </h2>
          <p className="text-gray-600">
            Manage your company details and business information
          </p>
        </div>
        <div className="flex items-center gap-3">
          {isEditing ? (
            <>
              <Button
                variant="outline"
                onClick={handleCancel}
                disabled={isSaving}
              >
                <X className="mr-2 h-4 w-4" />
                Cancel
              </Button>
              <Button
                onClick={handleSave}
                disabled={isSaving}
                className="bg-primary hover:bg-primary/90"
              >
                {isSaving ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Check className="mr-2 h-4 w-4" />
                )}
                Save Changes
              </Button>
            </>
          ) : (
            <Button
              onClick={() => setIsEditing(true)}
              className="bg-primary hover:bg-primary/90"
            >
              Edit Company Info
            </Button>
          )}
        </div>
      </div>

      {/* Company Overview */}
      {formData.company_name && (
        <Card className="border-primary/20 bg-gradient-to-r from-primary/5 to-primary/10">
          <CardContent className="p-6">
            <div className="flex items-start gap-4">
              <div className="rounded-lg bg-white p-3 shadow-sm">
                <Building2 className="h-8 w-8 text-primary" />
              </div>
              <div className="flex-1">
                <h3 className="text-xl font-bold text-gray-900">
                  {formData.company_name}
                </h3>
                {formData.company_description && (
                  <p className="mt-1 line-clamp-2 text-gray-600">
                    {formData.company_description}
                  </p>
                )}
                <div className="mt-3 flex flex-wrap gap-4 text-sm text-gray-500">
                  {formData.industry && (
                    <div className="flex items-center gap-1">
                      <Briefcase className="h-4 w-4" />
                      {formData.industry
                        .replace(/_/g, " ")
                        .replace(/\b\w/g, l => l.toUpperCase())}
                    </div>
                  )}
                  {formData.company_size && (
                    <div className="flex items-center gap-1">
                      <Users className="h-4 w-4" />
                      {formData.company_size} employees
                    </div>
                  )}
                  {formData.founded_year && (
                    <div className="flex items-center gap-1">
                      <Calendar className="h-4 w-4" />
                      Founded {formData.founded_year}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Basic Company Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Building2 className="h-5 w-5" />
            Basic Information
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="company_name">Company Name</Label>
              <Input
                id="company_name"
                name="company_name"
                value={formData.company_name || ""}
                onChange={handleInputChange}
                disabled={!isEditing}
                className={cn(!isEditing && "bg-gray-50")}
                placeholder="Your Company Ltd."
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="company_website">Company Website</Label>
              <Input
                id="company_website"
                name="company_website"
                value={formData.company_website || ""}
                onChange={handleInputChange}
                disabled={!isEditing}
                className={cn(!isEditing && "bg-gray-50")}
                placeholder="https://example.com"
              />
            </div>

            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="company_address">Company Address</Label>
              <Input
                id="company_address"
                name="company_address"
                value={formData.company_address || ""}
                onChange={handleInputChange}
                disabled={!isEditing}
                className={cn(!isEditing && "bg-gray-50")}
                placeholder="123 Business Street, City, State, ZIP"
              />
            </div>

            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="company_description">Company Description</Label>
              <Textarea
                id="company_description"
                name="company_description"
                value={formData.company_description || ""}
                onChange={handleInputChange}
                disabled={!isEditing}
                className={cn(!isEditing && "bg-gray-50")}
                placeholder="Brief description of your company's services and capabilities..."
                rows={3}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Company Details */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Business Details
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="registration_number">Registration Number</Label>
              <Input
                id="registration_number"
                name="registration_number"
                value={formData.registration_number || ""}
                onChange={handleInputChange}
                disabled={!isEditing}
                className={cn(!isEditing && "bg-gray-50")}
                placeholder="REG123456789"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="tax_id_or_vat">Tax ID / VAT Number</Label>
              <Input
                id="tax_id_or_vat"
                name="tax_id_or_vat"
                value={formData.tax_id_or_vat || ""}
                onChange={handleInputChange}
                disabled={!isEditing}
                className={cn(!isEditing && "bg-gray-50")}
                placeholder="TAX123456789"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="industry">Industry</Label>
              <Select
                value={formData.industry || ""}
                onValueChange={value => handleSelectChange("industry", value)}
                disabled={!isEditing}
              >
                <SelectTrigger className={cn(!isEditing && "bg-gray-50")}>
                  <SelectValue placeholder="Select industry" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="freight_forwarding">
                    Freight Forwarding
                  </SelectItem>
                  <SelectItem value="shipping_logistics">
                    Shipping & Logistics
                  </SelectItem>
                  <SelectItem value="manufacturing">Manufacturing</SelectItem>
                  <SelectItem value="retail_ecommerce">
                    Retail & E-commerce
                  </SelectItem>
                  <SelectItem value="automotive">Automotive</SelectItem>
                  <SelectItem value="food_beverage">Food & Beverage</SelectItem>
                  <SelectItem value="pharmaceuticals">
                    Pharmaceuticals
                  </SelectItem>
                  <SelectItem value="textiles">Textiles</SelectItem>
                  <SelectItem value="electronics">Electronics</SelectItem>
                  <SelectItem value="chemicals">Chemicals</SelectItem>
                  <SelectItem value="energy_oil_gas">
                    Energy, Oil & Gas
                  </SelectItem>
                  <SelectItem value="agriculture">Agriculture</SelectItem>
                  <SelectItem value="construction">Construction</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="company_size">Company Size</Label>
              <Select
                value={formData.company_size || ""}
                onValueChange={value =>
                  handleSelectChange("company_size", value)
                }
                disabled={!isEditing}
              >
                <SelectTrigger className={cn(!isEditing && "bg-gray-50")}>
                  <SelectValue placeholder="Select company size" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1-10">1-10 employees</SelectItem>
                  <SelectItem value="11-50">11-50 employees</SelectItem>
                  <SelectItem value="51-200">51-200 employees</SelectItem>
                  <SelectItem value="201-500">201-500 employees</SelectItem>
                  <SelectItem value="501-1000">501-1,000 employees</SelectItem>
                  <SelectItem value="1000+">1,000+ employees</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="founded_year">Founded Year</Label>
              <Input
                id="founded_year"
                name="founded_year"
                type="number"
                min="1900"
                max={new Date().getFullYear()}
                value={formData.founded_year || ""}
                onChange={handleInputChange}
                disabled={!isEditing}
                className={cn(!isEditing && "bg-gray-50")}
                placeholder="2020"
              />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
