"use client";

import { useSession } from "next-auth/react";
import { redirect } from "next/navigation";
import { useToast } from "@/hooks/use-toast";
import { useEffect, useState } from "react";
import { useUserProfileContext } from "@/contexts/UserProfileProvider";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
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

interface PersonalFormData {
  username: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  country: string;
  role: "beneficial_cargo_owner" | "freight_forwarder";
  company_logo: string | null;
}

// Cloudinary upload function
const uploadToCloudinary = async (file: File): Promise<string> => {
  const formData = new FormData();
  formData.append("file", file);
  formData.append(
    "upload_preset",
    process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET || "ubuntu"
  );

  try {
    const response = await fetch(
      `https://api.cloudinary.com/v1_1/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/auto/upload`,
      {
        method: "POST",
        body: formData,
      }
    );

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error?.message || "Failed to upload image");
    }

    const data = await response.json();
    return data.secure_url;
  } catch (error) {
    throw error;
  }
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

export default function PersonalInfo() {
  const { status } = useSession({
    required: true,
    onUnauthenticated() {
      redirect("/login");
    },
  });
  const { data: session } = useSession();
  const { profile, refresh } = useUserProfileContext();
  const { toast: useToastHook } = useToast();

  const [user, setUser] = useState<PersonalFormData | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploadingImage, setIsUploadingImage] = useState(false);

  const [formData, setFormData] = useState<PersonalFormData>({
    username: "",
    first_name: "",
    last_name: "",
    email: "",
    phone: "",
    country: "",
    company_logo: null,
    role: "beneficial_cargo_owner",
  });

  useEffect(() => {
    if (profile) {
      setFormData({
        username: profile.username || "",
        first_name: profile.first_name || "",
        last_name: profile.last_name || "",
        email: profile.email || "",
        phone: profile.phone || "",
        country: profile.country || "",
        company_logo: profile.company_logo || null,
        role: profile.role || "beneficial_cargo_owner",
      });
    }
  }, [profile]);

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
        `${process.env.NEXT_PUBLIC_AUTH_API_URL}/auth/profile/update/`,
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
          errorData.message || errorData.detail || "Failed to update profile"
        );
      }

      const data = await response.json();
      setFormData(data);
      setUser(data);
      setIsEditing(false);

      await refresh();
      toast.success("Personal information updated successfully");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to update profile"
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
          if (response.status === 401) {
            toast.error("Session expired. Please login again.");
            redirect("/login");
            return;
          }

          const errorData = await response.json().catch(() => ({}));
          throw new Error(
            errorData.message || errorData.detail || "Failed to fetch profile"
          );
        }

        const data = await response.json();
        setFormData(data);
        setUser(data);
      } catch (error) {
        toast.error(
          error instanceof Error ? error.message : "Failed to fetch profile"
        );
      } finally {
        setIsLoading(false);
      }
    };

    fetchProfile();
  }, [session, useToastHook]);

  if (status === "loading" || isLoading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="text-center">
          <Loader2 className="mx-auto mb-4 h-8 w-8 animate-spin text-primary" />
          <p className="text-gray-600">Loading personal information...</p>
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
            Personal Information
          </h2>
          <p className="text-gray-600">
            Manage your personal details and profile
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
              Edit Personal Info
            </Button>
          )}
        </div>
      </div>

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
                  className={cn("text-xs", getRoleBadgeColor(formData.role))}
                >
                  {getRoleDisplayName(formData.role)}
                </Badge>
              </div>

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
            Personal Details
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
              <Label htmlFor="first_name">First Name</Label>
              <Input
                id="first_name"
                name="first_name"
                value={formData.first_name}
                onChange={handleInputChange}
                disabled={!isEditing}
                className={cn(!isEditing && "bg-gray-50")}
                placeholder="John"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="last_name">Last Name</Label>
              <Input
                id="last_name"
                name="last_name"
                value={formData.last_name}
                onChange={handleInputChange}
                disabled={!isEditing}
                className={cn(!isEditing && "bg-gray-50")}
                placeholder="Doe"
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
    </div>
  );
}
