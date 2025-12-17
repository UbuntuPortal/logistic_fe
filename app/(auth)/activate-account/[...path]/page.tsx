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
    let token: string | undefined;
    let t: ReturnType<typeof setInterval> | null = null;

    if (Array.isArray(pathParam) && pathParam.length > 0) {
      token = pathParam[pathParam.length - 1];
    } else if (typeof pathParam === "string") {
      token = pathParam;
    }

    if (!token) {
      router.replace(
        `/verify-account?status=failed&message=${encodeURIComponent("Invalid activation link")}`
      );
      return;
    }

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

        console.log(data);

        if (res.ok) {
          return {
            status: "success",
            message: data.message || "Your account has been verified.",
            hasPassword: data.has_password,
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

    (async () => {
      const result = await verify();
      if (
        result.status === "success" &&
        result.hasPassword === false &&
        token
      ) {
        router.replace(`/set-password?token=${encodeURIComponent(token)}`);
        return;
      }
      let elapsed = 0;
      const total = 3000; // 3s before redirect
      const interval = 100;
      t = setInterval(() => {
        elapsed += interval;
        setProgress((elapsed / total) * 100);
        if (elapsed >= total) {
          if (t) clearInterval(t);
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
    })();

    // eslint-disable-next-line react-hooks/exhaustive-deps
    return () => {
      if (t) clearInterval(t);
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
