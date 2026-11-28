"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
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

  useEffect(() => {
    const pathParam = params?.path;
    let intervalId: ReturnType<typeof setInterval> | null = null;

    // 1️⃣ Extract token safely
    const token = Array.isArray(pathParam)
      ? pathParam.at(-1)
      : typeof pathParam === "string"
        ? pathParam
        : undefined;

    // 2️⃣ Guard: invalid or missing token
    if (!token) {
      router.replace(
        `/verify-account?status=failed&message=${encodeURIComponent(
          "Invalid activation link"
        )}`
      );
      return;
    }

    // 3️⃣ Verify token with backend
    const verify = async (): Promise<{
      status: "success" | "failed";
      message: string;
      hasPassword?: boolean;
    }> => {
      try {
        const base = process.env.NEXT_PUBLIC_AUTH_API_URL;

        const res = await fetch(`${base}/auth/verify-email/`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({ token }),
        });

        const data = await res.json().catch(() => ({}));

        if (!res.ok) {
          return {
            status: "failed",
            message: data?.message || data?.detail || "Verification failed.",
          };
        }

        return {
          status: "success",
          message: data?.message || "Your account has been verified.",
          hasPassword: data?.has_password,
        };
      } catch (error) {
        return {
          status: "failed",
          message:
            error instanceof Error
              ? error.message
              : "An unexpected error occurred.",
        };
      }
    };

    // 4️⃣ Execute verification flow
    (async () => {
      const result = await verify();

      // Redirect immediately if password not set
      if (result.status === "success" && result.hasPassword === false) {
        router.replace(`/set-password?token=${encodeURIComponent(token)}`);
        return;
      }

      // 5️⃣ Progress animation before redirect
      let elapsed = 0;
      const total = 3000;
      const step = 100;

      intervalId = setInterval(() => {
        elapsed += step;
        setProgress(Math.min((elapsed / total) * 100, 100));

        if (elapsed >= total) {
          if (intervalId) clearInterval(intervalId);

          router.replace(
            `/verify-account?status=${result.status}&message=${encodeURIComponent(
              result.message ||
                (result.status === "success"
                  ? "Account verified."
                  : "Verification failed.")
            )}`
          );
        }
      }, step);
    })();

    // 6️⃣ Cleanup
    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [params, router]);

  return (
    <Card className="w-full max-w-md">
      <CardHeader className="space-y-1">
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
  );
}
