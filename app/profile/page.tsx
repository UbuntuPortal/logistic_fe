"use client";

import { useSession } from "next-auth/react";
import { redirect } from "next/navigation";
import { useToast } from "@/hooks/use-toast";
import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Building2,
  Camera,
  Check,
  Loader2,
  Mail,
  MapPin,
  Phone,
  User,
  X,
} from "lucide-react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import Image from "next/image";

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

// Cloudinary upload function
const uploadToCloudinary = async (file: File): Promise<string> => {
  const formData = new FormData();
  formData.append("file", file);
  formData.append(
    "upload_preset",
    process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET || "ubuntu"
  );

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/auto/upload`,
    {
      method: "POST",
      body: formData,
    }
  );

  if (!response.ok) {
    throw new Error("Failed to upload image");
  }

  const data = await response.json();
  return data.secure_url;
};

const getRoleDisplayName = (role: string): string => {
  return role === "freight_forwarder"
    ? "Freight Forwarder"
    : "Beneficial Cargo Owner";
};

const getRoleBadgeColor = (role: string) => {
  return role === "freight_forwarder"
    ? "bg-blue-100 text-blue-700 border-blue-200"
    : "bg-green-100 text-green-700 border-green-200";
};

export default function UserProfile() {
  const { status } = useSession({
    required: true,
    onUnauthenticated() {
      redirect("/login");
    },
  });
  const { data: session } = useSession();
  const { toast: useToastHook } = useToast();

  const [user, setUser] = useState<ProfileFormData | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploadingImage, setIsUploadingImage] = useState(false);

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

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value || null,
    }));
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file");
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image size should be less than 5MB");
      return;
    }

    setIsUploadingImage(true);
    try {
      const imageUrl = await uploadToCloudinary(file);
      setFormData(prev => ({
        ...prev,
        company_logo: imageUrl,
      }));
      toast.success("Profile image uploaded successfully");
    } catch (error) {
      console.error("Image upload failed:", error);
      toast.error("Failed to upload image");
    } finally {
      setIsUploadingImage(false);
    }
  };

  const handleSave = async () => {
    if (!session?.user?.accessToken) return;

    setIsSaving(true);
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
        toast.error("Failed to update profile");
      }

      const data = await response.json();
      setFormData(data);
      setUser(data);
      setIsEditing(false);
      toast.success("Profile updated successfully");
    } catch {
      toast.error("Failed to update profile");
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
          toast.error("Failed to fetch profile");
        }

        const data = await response.json();
        setFormData(data);
        setUser(data);
      } catch {
        toast.error("Failed to fetch profile");
      } finally {
        setIsLoading(false);
      }
    };

    fetchProfile();
  }, [session, useToastHook]);

  if (status === "loading" || isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <div className="text-center">
          <Loader2 className="mx-auto mb-4 h-8 w-8 animate-spin text-primary" />
          <p className="text-gray-600">Loading profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="mx-auto p-6">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Profile</h1>
              <p className="mt-2 text-gray-600">
                Manage your personal and company information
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
                  Edit Profile
                </Button>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          {/* Profile Overview Card */}
          <Card className="overflow-hidden">
            <CardContent className="p-6">
              <div className="flex flex-col items-start gap-6 sm:flex-row sm:items-center">
                {/* Profile Image */}
                <div className="relative">
                  <div className="h-24 w-24 overflow-hidden rounded-full border-4 border-white bg-gray-100 shadow-lg">
                    {formData.company_logo ? (
                      <Image
                        src={formData.company_logo}
                        alt="Profile"
                        className="h-full w-full object-cover"
                        height={96}
                        width={96}
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-primary/20 to-primary/5">
                        <Image
                          src="https://github.com/shadcn.png"
                          alt={`${formData.username} user avatar`}
                          height={96}
                          width={96}
                        />
                      </div>
                    )}
                  </div>

                  {/* Image Upload Overlay */}
                  {isEditing && (
                    <label className="group absolute inset-0 flex cursor-pointer items-center justify-center rounded-full bg-black/50 transition-colors hover:bg-black/60">
                      {isUploadingImage ? (
                        <Loader2 className="h-5 w-5 animate-spin text-white" />
                      ) : (
                        <Camera className="h-5 w-5 text-white transition-transform group-hover:scale-110" />
                      )}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        className="hidden"
                        disabled={isUploadingImage}
                      />
                    </label>
                  )}
                </div>

                {/* User Info */}
                <div className="flex-1">
                  <div className="mb-2 flex items-center gap-3">
                    <h2 className="text-2xl font-semibold text-gray-900">
                      {formData.username || "User"}
                    </h2>
                    <Badge
                      className={cn(
                        "text-xs",
                        getRoleBadgeColor(formData.role)
                      )}
                    >
                      {getRoleDisplayName(formData.role)}
                    </Badge>
                  </div>

                  {formData.company_name && (
                    <p className="mb-2 text-lg text-gray-600">
                      {formData.company_name}
                    </p>
                  )}

                  <div className="flex flex-wrap gap-4 text-sm text-gray-500">
                    <div className="flex items-center gap-1">
                      <Mail className="h-4 w-4" />
                      {formData.email}
                    </div>
                    {formData.phone && (
                      <div className="flex items-center gap-1">
                        <Phone className="h-4 w-4" />
                        {formData.phone}
                      </div>
                    )}
                    {formData.country && (
                      <div className="flex items-center gap-1">
                        <MapPin className="h-4 w-4" />
                        {formData.country}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Personal Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5" />
                Personal Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="username">Username</Label>
                  <Input
                    id="username"
                    name="username"
                    value={formData.username}
                    onChange={handleInputChange}
                    disabled={!isEditing}
                    className={cn(!isEditing && "bg-gray-50")}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email">Email Address</Label>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    disabled={!isEditing}
                    className={cn(!isEditing && "bg-gray-50")}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="phone">Phone Number</Label>
                  <Input
                    id="phone"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    disabled={!isEditing}
                    className={cn(!isEditing && "bg-gray-50")}
                    placeholder="+1 (555) 123-4567"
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
                    className={cn(!isEditing && "bg-gray-50")}
                    placeholder="United States"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Company Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building2 className="h-5 w-5" />
                Company Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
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
                  <Label htmlFor="address">Company Address</Label>
                  <Input
                    id="address"
                    name="address"
                    value={formData.address || ""}
                    onChange={handleInputChange}
                    disabled={!isEditing}
                    className={cn(!isEditing && "bg-gray-50")}
                    placeholder="123 Business Street, City, State, ZIP"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Quick Stats Card */}
          <Card className="border-primary/20 bg-gradient-to-r from-primary/5 to-primary/10">
            <CardContent className="p-6">
              <div className="grid grid-cols-1 gap-6 text-center md:grid-cols-3">
                <div>
                  <div className="mb-1 text-2xl font-bold text-primary">
                    {formData.role === "freight_forwarder" ? "25+" : "12"}
                  </div>
                  <div className="text-sm text-gray-600">
                    {formData.role === "freight_forwarder"
                      ? "Active Routes"
                      : "Active Shipments"}
                  </div>
                </div>
                <div>
                  <div className="mb-1 text-2xl font-bold text-primary">
                    {formData.role === "freight_forwarder" ? "150+" : "$45K"}
                  </div>
                  <div className="text-sm text-gray-600">
                    {formData.role === "freight_forwarder"
                      ? "Clients Served"
                      : "Monthly Spend"}
                  </div>
                </div>
                <div>
                  <div className="mb-1 text-2xl font-bold text-primary">
                    {formData.role === "freight_forwarder" ? "98%" : "8"}
                  </div>
                  <div className="text-sm text-gray-600">
                    {formData.role === "freight_forwarder"
                      ? "On-Time Delivery"
                      : "Preferred Carriers"}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
