"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Icons } from "@/components/ui/icons";

export default function ActivateAccountPage({
  params,
}: {
  params: { path?: string[] };
}) {
  const router = useRouter();
  const [progress, setProgress] = useState(0);
  const [message, setMessage] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);

  useEffect(() => {
    // Extract token as the last segment of the catch-all `path` param.
    // If user visits /activate-account/uid/token we only take `token`.
    const pathParam = params?.path;
    let token: string | undefined;

    if (Array.isArray(pathParam) && pathParam.length > 0) {
      token = pathParam[pathParam.length - 1];
    } else if (typeof pathParam === "string") {
      token = pathParam;
    }

    if (!token) {
      // No token found in URL — redirect to verify page with failure
      router.replace(
        `/verify-account?status=failed&message=${encodeURIComponent("Invalid activation link")}`
      );
      return;
    }

    // Perform verification and return the result so the timer/redirect can use the
    // actual response instead of relying on stale closure-captured state.
    const verify = async (): Promise<{ status: string; message: string }> => {
      try {
        const base =
          process.env.NEXT_PUBLIC_AUTH_API_URL ||
          "https://authapi.ubuntuport.com";
        const res = await fetch(`${base}/auth/verify-email/`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          // IMPORTANT: send ONLY the token in the body per backend contract
          body: JSON.stringify({ token }),
        });

        const data = await res.json().catch(() => ({}));

        if (res.ok) {
          return {
            status: "success",
            message: data.message || "Your account has been verified.",
          };
        }

        return {
          status: "failed",
          message: data.message || data.detail || "Verification failed.",
        };
      } catch (err: any) {
        return {
          status: "failed",
          message: err?.message || "An unexpected error occurred.",
        };
      }
    };

    // Run verification, then start a short progress timer and redirect using the
    // verification result (avoids stale closure values).
    (async () => {
      const result = await verify();
      setStatus(result.status);
      setMessage(result.message);

      // progress indicator then redirect to `/verify-account`
      let elapsed = 0;
      const total = 3000; // 3s before redirect
      const interval = 100;
      const t = setInterval(() => {
        elapsed += interval;
        setProgress((elapsed / total) * 100);
        if (elapsed >= total) {
          clearInterval(t);
          router.replace(
            `/verify-account?status=${result.status}&message=${encodeURIComponent(
              result.message ||
                (result.status === "success"
                  ? "Account verified."
                  : "Verification failed.")
            )}`
          );
        }
      }, interval);

      return () => clearInterval(t);
    })();

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params, router]);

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
            Verifying account...
          </CardTitle>
          <CardDescription className="text-center text-gray-600">
            Please wait while we verify your account.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2 text-center">
            <Icons.mail className="mx-auto h-12 w-12 text-primary" />
            <p className="text-base text-gray-600">
              This should only take a moment. You will be redirected shortly.
            </p>
          </div>
          <div className="space-y-2">
            <p className="text-center text-sm text-gray-500">
              Redirecting in a few seconds...
            </p>
            <Progress value={progress} className="w-full" />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
