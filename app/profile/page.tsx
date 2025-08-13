"use client";

import { useSession } from "next-auth/react";
import { redirect } from "next/navigation";
import { useToast } from "@/hooks/use-toast";
import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import {
  BarChart3,
  Building,
  FileText,
  Globe,
  Mail,
  MapPin,
  Package,
  Phone,
  Truck,
  User,
} from "lucide-react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import { Separator } from "@/components/ui/separator";

interface ProfileFormData {
  username: string;
  first_name: string;
  last_name: string;
  email: string;
  company_name: string | null;
  address: string | null;
  phone: string;
  country: string;
  company_website: string | null;
  company_logo: string | null;
  role: "beneficial_cargo_owner" | "freight_forwarder";
  document: string | null;
}

// Role-based permissions
const PERMISSIONS = {
  freight_forwarder: {
    profile: [
      "manage_company_info",
      "view_service_areas",
      "manage_rates",
      "view_client_portfolio",
    ],
    features: ["booking_management", "rate_quotes", "client_analytics"],
  },
  beneficial_cargo_owner: {
    profile: [
      "manage_shipping_info",
      "view_cargo_tracking",
      "manage_suppliers",
      "view_cost_reports",
    ],
    features: ["shipment_tracking", "supplier_management", "cost_analytics"],
  },
};

const hasPermission = (userRole: string, permission: string): boolean => {
  return (
    PERMISSIONS[userRole as keyof typeof PERMISSIONS]?.profile?.includes(
      permission
    ) || false
  );
};

const getRoleDisplayName = (role: string): string => {
  return role === "freight_forwarder"
    ? "Freight Forwarder"
    : "Beneficial Cargo Owner";
};

const getRoleIcon = (role: string) => {
  return role === "freight_forwarder" ? (
    <Truck size={16} />
  ) : (
    <Package size={16} />
  );
};

export default function UserProfile() {
  const { status } = useSession({
    required: true,
    onUnauthenticated() {
      redirect("/login");
    },
  });
  const { data: session } = useSession();
  const { toast } = useToast();
  const [user, setUser] = useState<ProfileFormData | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState<ProfileFormData>({
    username: "",
    first_name: "",
    last_name: "",
    email: "",
    company_name: null,
    address: null,
    phone: "",
    country: "",
    company_website: null,
    company_logo: null,
    role: "beneficial_cargo_owner",
    document: null,
  });
  const [isLoading, setIsLoading] = useState(true);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value || null,
    }));
  };

  const handleSave = async () => {
    if (!session?.user?.accessToken) return;

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_AUTH_API_URL}/auth/profile/`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${session.user.accessToken}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(formData),
        }
      );

      if (!response.ok) {
        throw new Error("Failed to update profile");
      }

      const data = await response.json();
      setFormData(data);
      setUser(data);
      setIsEditing(false);
      toast({
        title: "Success",
        description: "Profile updated successfully",
      });
    } catch {
      toast({
        title: "Error",
        description: "Failed to update profile",
        variant: "destructive",
      });
    }
  };

  // Freight Forwarder specific content
  const FreightForwarderContent = () => (
    <>
      {hasPermission(formData.role, "manage_company_info") && (
        <Card className="mb-6 border-0 bg-white p-6 shadow-sm">
          <h3 className="mb-4 flex items-center text-lg font-semibold text-gray-900">
            <Building className="mr-2 h-5 w-5" />
            Company Information
          </h3>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="company_name">Company Name</Label>
              <Input
                id="company_name"
                name="company_name"
                value={formData.company_name || ""}
                onChange={handleInputChange}
                disabled={!isEditing}
                className="border border-gray-200"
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
                className="border border-gray-200"
                placeholder="https://example.com"
              />
            </div>
            <div className="col-span-2 space-y-2">
              <Label htmlFor="address">Company Address</Label>
              <Input
                id="address"
                name="address"
                value={formData.address || ""}
                onChange={handleInputChange}
                disabled={!isEditing}
                className="border border-gray-200"
              />
            </div>
          </div>
        </Card>
      )}

      {hasPermission(formData.role, "view_service_areas") && (
        <Card className="mb-6 border-0 bg-white p-6 shadow-sm">
          <h3 className="mb-4 flex items-center text-lg font-semibold text-gray-900">
            <BarChart3 className="mr-2 h-5 w-5" />
            Service Overview
          </h3>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="rounded-lg bg-blue-50 p-4 text-center">
              <p className="text-2xl font-bold text-blue-600">25+</p>
              <p className="text-sm text-blue-800">Active Routes</p>
            </div>
            <div className="rounded-lg bg-green-50 p-4 text-center">
              <p className="text-2xl font-bold text-green-600">150+</p>
              <p className="text-sm text-green-800">Clients Served</p>
            </div>
            <div className="rounded-lg bg-purple-50 p-4 text-center">
              <p className="text-2xl font-bold text-purple-600">98%</p>
              <p className="text-sm text-purple-800">On-Time Delivery</p>
            </div>
          </div>
        </Card>
      )}
    </>
  );

  // BCO specific content
  const BCOContent = () => (
    <>
      {hasPermission(formData.role, "manage_shipping_info") && (
        <Card className="mb-6 border-0 bg-white p-6 shadow-sm">
          <h3 className="mb-4 flex items-center text-lg font-semibold text-gray-900">
            <Package className="mr-2 h-5 w-5" />
            Shipping Information
          </h3>
          <div className="grid grid-cols-1 gap-6">
            <div className="space-y-2">
              <Label htmlFor="address">Primary Shipping Address</Label>
              <Input
                id="address"
                name="address"
                value={formData.address || ""}
                onChange={handleInputChange}
                disabled={!isEditing}
                className="border border-gray-200"
                placeholder="Enter your primary shipping address"
              />
            </div>
          </div>
        </Card>
      )}

      {hasPermission(formData.role, "view_cargo_tracking") && (
        <Card className="mb-6 border-0 bg-white p-6 shadow-sm">
          <h3 className="mb-4 flex items-center text-lg font-semibold text-gray-900">
            <BarChart3 className="mr-2 h-5 w-5" />
            Shipping Overview
          </h3>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="rounded-lg bg-orange-50 p-4 text-center">
              <p className="text-2xl font-bold text-orange-600">12</p>
              <p className="text-sm text-orange-800">Active Shipments</p>
            </div>
            <div className="rounded-lg bg-teal-50 p-4 text-center">
              <p className="text-2xl font-bold text-teal-600">$45K</p>
              <p className="text-sm text-teal-800">Monthly Spend</p>
            </div>
            <div className="rounded-lg bg-indigo-50 p-4 text-center">
              <p className="text-2xl font-bold text-indigo-600">8</p>
              <p className="text-sm text-indigo-800">Preferred Carriers</p>
            </div>
          </div>
        </Card>
      )}
    </>
  );

  useEffect(() => {
    const fetchProfile = async () => {
      if (!session?.user?.accessToken) return;

      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_AUTH_API_URL}/auth/profile/`,
          {
            headers: {
              Authorization: `Bearer ${session.user.accessToken}`,
            },
          }
        );

        if (!response.ok) {
          throw new Error("Failed to fetch profile");
        }

        const data = await response.json();
        setFormData(data);
        setUser(data);
      } catch {
        toast({
          title: "Error",
          description: "Failed to fetch profile data",
          variant: "destructive",
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetchProfile();
  }, [session, toast]);

  if (status === "loading" || isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FCFCFD] p-6 md:p-8 lg:p-10">
        <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6 md:p-8">
      <div className="mx-auto">
        <div className="mb-8 flex items-center justify-between border-b-2 border-dashed border-primary pb-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Profile</h1>
            <p className="mt-1 text-sm text-gray-500">
              View and manage your profile details based on your role.
            </p>
          </div>
          {isEditing ? (
            <div className="flex gap-4">
              <Button variant="outline" onClick={() => setIsEditing(false)}>
                Cancel
              </Button>
              <Button
                className="bg-purple-600 text-white hover:bg-purple-700"
                onClick={handleSave}
              >
                Save Changes
              </Button>
            </div>
          ) : (
            <Button
              className="bg-purple-600 text-white hover:bg-purple-700"
              onClick={() => setIsEditing(true)}
            >
              Edit Profile
            </Button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-4">
          {/* Profile Summary Card */}
          <Card className="h-fit border-0 bg-primary p-6 shadow-sm">
            <div className="flex flex-col items-center">
              <h1 className="text-center text-2xl font-semibold text-white">
                {user?.username}
              </h1>
              <div className="mb-4 mt-2 flex items-center gap-2">
                <span className="text-white">{getRoleIcon(formData.role)}</span>
                <h3 className="text-xs font-semibold text-white">
                  {getRoleDisplayName(formData.role)}
                </h3>
              </div>

              <div className="w-50 h-50 relative my-4 flex items-center justify-center rounded-full bg-white/20">
                <Image
                  src={
                    formData.company_logo
                      ? formData.company_logo
                      : "https://github.com/shadcn.png"
                  }
                  alt="Profile"
                  width={180}
                  height={180}
                  className="h-full w-full rounded-full object-cover"
                />
              </div>

              {/* Show company name only for FF or if BCO has one */}
              {formData.company_name && (
                <>
                  <h2 className="mb-2 text-center text-lg font-semibold text-white">
                    {formData.company_name}
                  </h2>
                  <Separator className="mb-6 w-full" />
                </>
              )}

              <div className="w-full space-y-4">
                <div className="flex items-start space-x-3">
                  <div className="mt-1 flex h-7 w-7 items-center justify-center rounded-full bg-purple-100">
                    <Mail size={14} className="text-purple-600" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-black">Email</p>
                    <p className="text-sm text-white">{user?.email}</p>
                  </div>
                </div>

                <div className="flex items-start space-x-3">
                  <div className="mt-1 flex h-7 w-7 items-center justify-center rounded-full bg-purple-100">
                    <Phone size={14} className="text-purple-600" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-black">Phone</p>
                    <p className="text-sm text-white">{user?.phone}</p>
                  </div>
                </div>

                {formData.address && (
                  <div className="flex items-start space-x-3">
                    <div className="mt-1 flex h-7 w-7 items-center justify-center rounded-full bg-purple-100">
                      <MapPin size={14} className="text-purple-600" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-black">Address</p>
                      <p className="text-sm text-white">{formData.address}</p>
                    </div>
                  </div>
                )}

                {formData.company_website && (
                  <div className="flex items-start space-x-3">
                    <div className="mt-1 flex h-7 w-7 items-center justify-center rounded-full bg-purple-100">
                      <Globe size={14} className="text-purple-600" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-black">Website</p>
                      <p className="break-all text-sm text-white">
                        {formData.company_website}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </Card>

          {/* Main Content Area */}
          <div className="space-y-6 lg:col-span-3">
            {/* Basic Information Card */}
            <Card className="border-0 bg-white p-6 shadow-sm">
              <h3 className="mb-4 flex items-center text-lg font-semibold text-gray-900">
                <User className="mr-2 h-5 w-5" />
                Personal Information
              </h3>
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="username">Username</Label>
                  <Input
                    id="username"
                    name="username"
                    value={formData.username}
                    onChange={handleInputChange}
                    disabled={!isEditing}
                    className="border border-gray-200"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    disabled={!isEditing}
                    className="border border-gray-200"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone</Label>
                  <Input
                    id="phone"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    disabled={!isEditing}
                    className="border border-gray-200"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="country">Country</Label>
                  <Input
                    id="country"
                    name="country"
                    value={formData.country}
                    onChange={handleInputChange}
                    disabled={!isEditing}
                    className="border border-gray-200"
                  />
                </div>
              </div>
            </Card>

            {/* Role-specific content */}
            {formData.role === "freight_forwarder" ? (
              <FreightForwarderContent />
            ) : (
              <BCOContent />
            )}

            {/* Role Access Information */}
            <Card className="border border-blue-200 bg-blue-50 p-6">
              <h3 className="mb-3 flex items-center text-lg font-semibold text-blue-900">
                <FileText className="mr-2 h-5 w-5" />
                Access Level
              </h3>
              <p className="text-sm text-blue-800">
                Your account has{" "}
                <strong>{getRoleDisplayName(formData.role)}</strong> privileges.
                This determines what features and information you can access
                within the platform.
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {PERMISSIONS[formData.role].features.map((feature, index) => (
                  <span
                    key={index}
                    className="rounded-full bg-blue-100 px-2 py-1 text-xs text-blue-800"
                  >
                    {feature.replace("_", " ")}
                  </span>
                ))}
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
