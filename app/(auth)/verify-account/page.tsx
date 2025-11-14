"use client";

import { useEffect, useState, Suspense } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Icons } from "@/components/ui/icons";
import { Button } from "@/components/ui/button";

function VerifyAccountContent() {
  const router = useRouter();
  const params = useSearchParams();
  const status = params.get("status"); // backend can set ?status=success or ?status=failed
  const message = params.get("message"); // backend can set a custom message

  // If `status` is null it's the post-registration landing page (tell user to check email).
  // If `status` is present it represents the outcome of an activation attempt and we
  // keep the auto-redirect behaviour for success/failure flows.
  const isSuccess = status === "success";
  const isRegistrationLanding = status === null;

  const [progress, setProgress] = useState(0);

  useEffect(() => {
    // Only auto-redirect when we have an activation result provided by the backend
    // (i.e., status is not null). For the normal registration flow (no status), we
    // show instructions to check email and do not redirect automatically.
    if (isRegistrationLanding) return;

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
  }, [router, isRegistrationLanding]);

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
            {isRegistrationLanding
              ? "Registration Successful"
              : isSuccess
                ? "Account Verified!"
                : "Verification Failed"}
          </CardTitle>
          <CardDescription
            className={`text-center ${
              isRegistrationLanding
                ? "text-primary"
                : isSuccess
                  ? "text-green-600"
                  : "text-red-600"
            }`}
          >
            {isRegistrationLanding
              ? "Signup successful! Please check your email for the activation link to verify your account."
              : message ||
                (isSuccess
                  ? "Your account has been successfully verified. You can now log in."
                  : "Sorry, we could not verify your account. Please try again or contact support.")}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* For registration landing (no status): show a simple instruction and don't
              auto-redirect. For activation result, show the mail/info and auto-redirect. */}
          {(isSuccess || !isRegistrationLanding) && (
            <div className="space-y-2 text-center">
              <Icons.mail className="mx-auto h-12 w-12 text-primary" />
              <p className="text-base text-gray-600">
                {isRegistrationLanding
                  ? "Check your inbox (and spam folder) for the activation link."
                  : "You will be automatically redirected to the login page. If not, please click the button below."}
              </p>
            </div>
          )}
          {/* Show progress only when we will auto-redirect (activation flow). */}
          {!isRegistrationLanding && (
            <div className="space-y-2">
              <p className="text-center text-sm text-gray-500">
                Redirecting to login page in{" "}
                {Math.ceil(((100 - progress) / 100) * 7)} seconds...
              </p>
              <Progress value={progress} className="w-full" />
            </div>
          )}
        </CardContent>
        <CardFooter className="flex flex-col space-y-4">
          <Button asChild className="w-full bg-primary">
            <Link href="/login">Go to Login</Link>
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}

export default function VerifyAccountPage() {
  return (
    <Suspense
      fallback={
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
                Loading...
              </CardTitle>
            </CardHeader>
          </Card>
        </div>
      }
    >
      <VerifyAccountContent />
    </Suspense>
  );
}
