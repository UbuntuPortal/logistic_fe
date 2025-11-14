"use client";

import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Icons } from "@/components/ui/icons";
import { useEffect, useState } from "react";
import { Progress } from "@radix-ui/react-progress";

export default function VerifyAccount() {
  const router = useRouter();
  const params = useSearchParams();

  const status = params.get("status"); // backend can set ?status=success or ?status=failed
  const message = params.get("message"); // backend can set a custom message

  const hasStatus = status !== null;
  const isSuccess = status === "success";
  const isPending = !hasStatus; // registration flow: no status means "check your email"

  const [progress, setProgress] = useState(0);

  useEffect(() => {
    // Only auto-redirect when verification explicitly succeeded (activation flow).
    if (!isSuccess) return;

    const redirectTime = 7000; // 7 seconds
    const interval = 100; // Update progress every 100ms
    let elapsedTime = 0;

    const timer = setInterval(() => {
      elapsedTime += interval;
      setProgress((elapsedTime / redirectTime) * 100);

      if (elapsedTime >= redirectTime) {
        clearInterval(timer);
        router.push("/login");
      }
    }, interval);

    return () => clearInterval(timer);
  }, [router, isSuccess]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-blue-100 via-white to-purple-100 p-4">
      <Card className="w-full max-w-md shadow-lg">
        <CardHeader className="space-y-1">
          <div className="mb-4 flex justify-center">
            <Image
              src="/logo_complete.png"
              width={180}
              height={60}
              alt="UbuntuPortal Logo"
              className="h-12 w-auto"
            />
          </div>
          <CardTitle className="text-center text-2xl font-bold">
            {isPending
              ? "Registration Successful"
              : isSuccess
                ? "Account Verified!"
                : "Verification Failed"}
            Verify Your Account
          </CardTitle>
          <CardDescription
            className={`text-center ${
              isPending
                ? "text-primary"
                : isSuccess
                  ? "text-green-600"
                  : "text-red-600"
            }`}
          >
            {message ||
              (isPending
                ? "Thank you for registering. Please check your email for an activation link to complete your account setup."
                : isSuccess
                  ? "Your account has been successfully verified. You can now log in."
                  : "Sorry, we could not verify your account. Please try again or contact support.")}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {isPending && (
            <div className="space-y-2 text-center">
              <Icons.mail className="mx-auto h-12 w-12 text-primary" />
              <p className="text-base text-gray-600">
                Please check your email for an activation link. Once you click
                the link in your email, your account will be activated.
              </p>
            </div>
          )}

          {isSuccess && (
            <div className="space-y-2">
              <p className="text-center text-sm text-gray-500">
                Redirecting to login page in{" "}
                {Math.ceil(((100 - progress) / 100) * 7)} seconds...
              </p>
              <Progress value={progress} className="w-full" />
            </div>
          )}
          <div className="space-y-2 text-center">
            <Icons.mail className="mx-auto h-12 w-12 text-blue-500" />
            <p className="text-base text-gray-600">
              Please check your email to verify your account. We've sent you a
              message with a verification link.
            </p>
          </div>
          <div className="flex justify-center">
            <Button
              onClick={() => router.push("/login")}
              className="w-full max-w-xs"
            >
              Go to Login
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
