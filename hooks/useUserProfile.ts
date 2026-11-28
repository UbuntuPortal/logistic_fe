"use client";
import { useState, useEffect, useCallback } from "react";
import { useSession } from "next-auth/react";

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

export function useUserProfile() {
  const { data: session } = useSession();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchProfile = useCallback(async () => {
    if (!session?.user?.accessToken) {
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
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
          throw new Error("Session expired. Please login again.");
        }
        const errorData = await response.json().catch(() => ({}));
        throw new Error(
          errorData.message || errorData.detail || "Failed to fetch profile"
        );
      }

      const data = await response.json();
      setProfile(data);
      setError(null);
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Failed to fetch profile";
      setError(errorMessage);
      console.error("Fetch profile error:", err);
    } finally {
      setIsLoading(false);
    }
  }, [session?.user?.accessToken]);

  // Initial fetch
  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  // Refresh function that can be called anywhere
  const refresh = useCallback(() => {
    return fetchProfile();
  }, [fetchProfile]);

  return {
    profile,
    isLoading,
    error,
    refresh,
  };
}
