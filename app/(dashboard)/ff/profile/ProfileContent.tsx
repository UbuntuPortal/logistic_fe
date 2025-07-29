"use client";
import { useSession } from "next-auth/react";
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import Image from "next/image";
import { Mail, Phone, MapPin } from "lucide-react";
interface ProfileFormData {
  username: string;
  first_name: string;
  last_name: string;
  email: string;
  company_name: string;
  address: string;
  phone: string;
  country: string;
  company_website: string;
  company_logo: string | null;
}

export const ProfileContent = () => {
  const { data: session } = useSession();
  const { toast } = useToast();
  const [user, setUser] = useState<ProfileFormData | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState<ProfileFormData>({
    username: "",
    first_name: "",
    last_name: "",
    email: "",
    company_name: "",
    address: "",
    phone: "",
    country: "",
    company_website: "",
    company_logo: null,
  });
  const [isLoading, setIsLoading] = useState(true);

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
  }, [session, toast, user]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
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

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 p-6 md:p-8 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6 md:p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-8 border-b-2 border-dashed pb-4 border-primary">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Profile</h1>
            <p className="text-sm text-gray-500 mt-1">
              View all your profile details here.
            </p>
          </div>
          {isEditing ? (
            <div className="flex gap-4">
              <Button variant="outline" onClick={() => setIsEditing(false)}>
                Cancel
              </Button>
              <Button
                className="bg-purple-600 hover:bg-purple-700 text-white"
                onClick={handleSave}
              >
                Save Changes
              </Button>
            </div>
          ) : (
            <Button
              className="bg-purple-600 hover:bg-purple-700 text-white"
              onClick={() => setIsEditing(true)}
            >
              Edit Profile
            </Button>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Profile Summary Card */}
          <Card className="p-6 h-fit bg-primary shadow-sm border-0">
            <div className="flex flex-col items-center">
              <h1 className="text-2xl text-white font-semibold">
                {user?.username}
              </h1>
              <h3 className="text-xs text-white font-semibold">
                Freight Forwarder
              </h3>
              <div className="relative w-48 h-48 rounded-full flex items-center justify-center my-4">
                <Image
                  src="https://github.com/shadcn.png"
                  alt="Company Logo"
                  width={100}
                  height={100}
                  className="w-full h-full object-cover rounded-full"
                />
              </div>
              <h2 className="text-lg font-semibold text-white mb-2">
                {user?.company_name}
              </h2>
              <Separator className="mb-6 w-full" />
              <div className="w-full space-y-4">
                <div className="flex items-start space-x-3">
                  <div className="w-7 h-7 mt-1 rounded-full bg-purple-100 flex items-center justify-center">
                    <span className="text-purple-600">
                      <Mail size={14} />
                    </span>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-[#000]">Email</p>
                    <p className="text-sm text-white">{user?.email}</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-7 h-7 mt-1 rounded-full bg-purple-100 flex items-center justify-center">
                    <span className="text-purple-600">
                      <Phone size={14} />
                    </span>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-[#000]">Phone</p>
                    <p className="text-sm text-white">{user?.phone}</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-7 h-7 mt-1 rounded-full bg-purple-100 flex items-center justify-center">
                    <span className="text-purple-600">
                      <MapPin size={14} />
                    </span>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-[#000]">Location</p>
                    <p className="text-sm text-white">{user?.address}</p>
                  </div>
                </div>
              </div>
            </div>
          </Card>

          {/* Main Form Card */}
          <Card className="p-6 lg:col-span-2 bg-white shadow-sm border-0">
            <div className="space-y-8">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  Bio and other details
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="company_name">Company Name</Label>
                    <Input
                      id="company_name"
                      name="company_name"
                      value={formData.company_name}
                      onChange={handleInputChange}
                      disabled={!isEditing}
                      className="border border-gray-200"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Company GST No.</Label>
                    <Input
                      value="34567"
                      disabled
                      className="border border-gray-200 bg-gray-50"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="company_website">Company Website</Label>
                    <Input
                      id="company_website"
                      name="company_website"
                      value={formData.company_website || "-------"}
                      onChange={handleInputChange}
                      disabled={!isEditing}
                      className="border border-gray-200"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="address">Contact Person Name</Label>
                    <Input
                      id="first_name"
                      name="first_name"
                      value={formData.first_name}
                      onChange={handleInputChange}
                      disabled={!isEditing}
                      className="border border-gray-200"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Designation</Label>
                    <Input
                      value="Nintendo"
                      disabled
                      className="border border-gray-200 bg-gray-50"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone">Contact Number</Label>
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
                    <Label htmlFor="email">Contact Mail Id</Label>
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
                    <Label>No Of Employees</Label>
                    <Input
                      value="43"
                      disabled
                      className="border border-gray-200 bg-gray-50"
                    />
                  </div>
                  <div className="col-span-2">
                    <Label htmlFor="address">Company Address</Label>
                    <Input
                      id="address"
                      name="address"
                      value={formData.address}
                      onChange={handleInputChange}
                      disabled={!isEditing}
                      className="border border-gray-200 mt-2"
                    />
                  </div>
                </div>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex flex-col">
              <h3 className="text-xl font-semibold mb-6">Company Document</h3>
              <div className="bg-primary text-white p-6 rounded-lg">
                <h4 className="font-semibold mb-4">{formData.company_name}</h4>
                <div className="space-y-4">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="flex items-center gap-4">
                      <div className="bg-white p-2 rounded">
                        <svg
                          width="24"
                          height="24"
                          viewBox="0 0 24 24"
                          fill="none"
                        >
                          <rect width="24" height="24" rx="4" fill="white" />
                        </svg>
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-medium">
                          Company GST Certificate
                        </p>
                        <Button
                          variant="link"
                          className="text-white p-0 h-auto text-sm"
                        >
                          Click To See
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
