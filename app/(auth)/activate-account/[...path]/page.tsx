"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import axios from "axios";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Icons } from "@/components/ui/icons";
import { toast } from "sonner";

export default function ActivateAccountCatchAll({
  params,
}: {
  params: { path: string[] };
}) {
  const router = useRouter();
  const [status, setStatus] = useState<"loading" | "success" | "error">(
    "loading"
  );

  useEffect(() => {
    const run = async () => {
      const segments = params.path || [];
      if (segments.length === 0) {
        setStatus("error");
        toast.error("Invalid activation link.");
        return;
      }

      // The token should be the last segment. Join in case segment splitting
      // produced partial pieces (it shouldn't for dots, but this is robust).
      const token = segments.join("/");

      try {
        const resp = await axios.post(
          "https://authapi.ubuntuport.com/auth/verify-email/",
          { token },
          { headers: { "Content-Type": "application/json" } }
        );

        if (resp.status === 200) {
          setStatus("success");
          const message =
            resp.data?.message || resp.data?.messae || "Email verified";
          toast.success(message);
          const nextStep = resp.data?.next_step;
          if (nextStep === "login")
            setTimeout(() => router.push("/login"), 1200);
        } else {
          setStatus("error");
          toast.error(resp.data?.message || "Verification failed.");
        }
      } catch (err: any) {
        setStatus("error");
        const serverMsg =
          err?.response?.data?.message ||
          err?.response?.data?.messae ||
          err?.message;
        toast.error(serverMsg || "An error occurred during verification.");
        console.error("Activation catch-all error:", err);
      }
    };

    run();
  }, [params.path, router]);

  const render = () => {
    switch (status) {
      case "success":
        return (
          <>
            <CardHeader className="items-center space-y-1 text-center">
              <CardTitle className="text-2xl font-bold text-green-600">
                Email Verified
              </CardTitle>
              <CardDescription className="text-center text-primary">
                Your email has been verified
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col items-center justify-center gap-4">
              <p className="text-lg text-gray-700">
                Your email was verified successfully. Redirecting to login...
              </p>
              <Icons.checkCircle className="h-16 w-16 animate-bounce text-green-600" />
            </CardContent>
          </>
        );
      case "error":
        return (
          <>
            <CardHeader className="items-center space-y-1 text-center">
              <CardTitle className="text-2xl font-bold text-red-600">
                Verification Failed
              </CardTitle>
              <CardDescription className="text-center text-primary">
                We couldn't verify your email
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col items-center justify-center gap-4">
              <p className="text-lg text-gray-700">
                The activation link is invalid or the token has expired. Please
                request a new verification email or contact support.
              </p>
              <Icons.alertCircle className="h-16 w-16 animate-pulse text-red-600" />
              <Button
                className="mx-auto mt-4"
                onClick={() => router.push("/login")}
              >
                Return to Login
              </Button>
            </CardContent>
          </>
        );
      default:
        return (
          <>
            <CardHeader className="items-center space-y-1 text-center">
              <CardTitle className="text-2xl font-bold text-blue-600">
                Verifying Email
              </CardTitle>
              <CardDescription className="text-center text-primary">
                Please wait while we confirm your account
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col items-center justify-center gap-4">
              <p className="text-lg text-gray-700">
                Please wait while we verify your email...
              </p>
              <Icons.loader className="h-16 w-16 animate-spin text-blue-600" />
            </CardContent>
          </>
        );
    }
  };

  // Use the auth layout's centering — render a card with the same size used
  // in Login/Register pages for visual consistency.
  return <Card className="w-full max-w-md">{render()}</Card>;
}
