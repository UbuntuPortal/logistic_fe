"use client";

import { useSession } from "next-auth/react";
import { redirect } from "next/navigation";
import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Building2, User } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import PersonalInfo from "./personal/page";
import CompanyInfo from "./company/page";

export default function ProfilePage() {
  const router = useRouter();
  const session = useSession();
  const searchParams = useSearchParams();
  const { status } = useSession({
    required: true,
    onUnauthenticated() {
      redirect("/login");
    },
  });

  const userRole = session.data?.user.role;

  // Get tab from URL params, default to 'personal'
  const tab = searchParams.get("tab") || "personal";
  const [activeTab, setActiveTab] = useState(tab);

  // Update URL when tab changes
  const handleTabChange = (newTab: string) => {
    setActiveTab(newTab);
    router.push(`/profile?tab=${newTab}`, { scroll: false });
  };

  // Update activeTab when URL changes
  useEffect(() => {
    const urlTab = searchParams.get("tab") || "personal";
    setActiveTab(urlTab);
  }, [searchParams]);

  if (status === "loading") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-b-2 border-primary" />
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
          <h1 className="text-3xl font-bold text-gray-900">Profile Settings</h1>
          <p className="mt-2 text-gray-600">
            Manage your personal and company information
          </p>
        </div>

        {/* Tabbed Interface */}
        <Tabs
          value={activeTab}
          onValueChange={handleTabChange}
          className="space-y-6"
        >
          <TabsList className="grid w-full grid-cols-2 lg:w-[400px]">
            <TabsTrigger value="personal" className="flex items-center gap-2">
              <User className="h-4 w-4" />
              Personal Info
            </TabsTrigger>
            {userRole === "freight_forwarder" ? (
              <TabsTrigger value="company" className="flex items-center gap-2">
                <Building2 className="h-4 w-4" />
                Company Info
              </TabsTrigger>
            ) : (
              ""
            )}
          </TabsList>

          <TabsContent value="personal" className="space-y-6">
            <PersonalInfo />
          </TabsContent>
          {userRole === "freight_forwarder" ? (
            <TabsContent value="company" className="space-y-6">
              <CompanyInfo />
            </TabsContent>
          ) : (
            ""
          )}
        </Tabs>
      </div>
    </div>
  );
}
