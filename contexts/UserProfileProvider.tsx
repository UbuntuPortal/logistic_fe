"use client";
import React, { createContext, useContext, ReactNode } from "react";
import { useUserProfile } from "@/hooks/useUserProfile";

interface UserProfile {
  username: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  country: string;
  role: "beneficial_cargo_owner" | "freight_forwarder";
  company_logo: string | null;
  company_name?: string | null;
  address?: string | null;
  company_website?: string | null;
  company_description?: string | null;
  company_registration_number?: string | null;
  tax_id?: string | null;
  industry?: string | null;
  company_size?: string | null;
  founded_year?: string | null;
}

interface UserProfileContextType {
  profile: UserProfile | null;
  isLoading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
}

const UserProfileContext = createContext<UserProfileContextType | undefined>(
  undefined
);

export function UserProfileProvider({ children }: { children: ReactNode }) {
  const userProfile = useUserProfile();

  return (
    <UserProfileContext.Provider value={userProfile}>
      {children}
    </UserProfileContext.Provider>
  );
}

export function useUserProfileContext() {
  const context = useContext(UserProfileContext);
  if (context === undefined) {
    throw new Error(
      "useUserProfileContext must be used within a UserProfileProvider"
    );
  }
  return context;
}
