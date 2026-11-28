// Archived: original route moved here to avoid Next dynamic slug conflict.
// File moved from app/(auth)/activate-account/[uid64]/[token]/page.tsx
"use client";

import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import axios from "axios";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Icons } from "@/components/ui/icons";
import { toast } from "sonner";

export default function ArchivedActivateAccountUid64Token({
  params,
}: {
  params: { token: string; uid64: string };
}) {
  const router = useRouter();
  const [activationStatus, setActivationStatus] = useState<
    "loading" | "success" | "error"
  >("loading");

  useEffect(() => {
    const activateAccount = async () => {
      if (params.token) {
        try {
          const response = await axios.get(
            `${process.env.NEXT_PUBLIC_AUTH_API_URL}/activate-account/${params.uid64}/${params.token}/`
          );

          if (response.status === 200) {
            setActivationStatus("success");
            toast.success("Account activated successfully!");
            setTimeout(() => {
              router.push("/login");
            }, 3000);
          } else {
            setActivationStatus("error");
            toast.error("Account activation failed. Please try again.");
          }
        } catch (error) {
          console.error("Error activating account:", error);
          setActivationStatus("error");
          const message =
            error &&
            typeof error === "object" &&
            "response" in error &&
            (error as any).response?.data?.detail
              ? (error as any).response.data.detail
              : "An error occurred during account activation.";
          toast.error(message);
        }
      }
    };

    activateAccount();
  }, [params.token, router]);

  const renderContent = () => {
    switch (activationStatus) {
      case "success":
        return (
          <>
            <CardHeader>
              <CardTitle className="text-2xl font-bold text-green-600">
                Account Activated!
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="mb-4 text-lg text-gray-700">
                Your account has been activated successfully. Redirecting to the
                login page...
              </p>
              <Icons.checkCircle className="mx-auto h-16 w-16 animate-bounce text-green-600" />
            </CardContent>
          </>
        );
      case "error":
        return (
          <>
            <CardHeader>
              <CardTitle className="text-2xl font-bold text-red-600">
                Activation Failed
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="mb-4 text-lg text-gray-700">
                Invalid activation link or token has expired. Please contact
                support for assistance.
              </p>
              <Icons.alertCircle className="mx-auto h-16 w-16 animate-pulse text-red-600" />
              <Button className="mt-4" onClick={() => router.push("/login")}>
                Return to Login
              </Button>
            </CardContent>
          </>
        );
      default:
        return (
          <>
            <CardHeader>
              <CardTitle className="text-2xl font-bold text-blue-600">
                Activating Account
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="mb-4 text-lg text-gray-700">
                Please wait while we activate your account...
              </p>
              <Icons.loader className="mx-auto h-16 w-16 animate-spin text-blue-600" />
            </CardContent>
          </>
        );
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-blue-100 via-white to-purple-100">
      <Card className="w-full max-w-md shadow-lg">{renderContent()}</Card>
    </div>
  );
}
