"use client";

import React, { Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { ResetPasswordForm } from "@/components/auth/ResetPasswordForm";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";

// Landing page for the reset email: /reset-password?uid=…&token=… (also
// accepts `uidb64`). The link format is an open contract item — see
// lib/auth/passwordReset.ts.
function ResetPasswordContent() {
  const params = useSearchParams();
  const uid = params.get("uid") ?? params.get("uidb64");
  const token = params.get("token");
  return <ResetPasswordForm uid={uid} token={token} />;
}

export default function ResetPasswordPage() {
  return (
    <div className="flex min-h-screen w-full flex-col overflow-hidden">
      <div className="flex flex-1">
        <div className="hidden w-1/2 flex-col items-center justify-center p-4 lg:flex">
          <Link href="/" className="mb-4">
            <Image
              src="/portexperience.png"
              width={80}
              height={16}
              alt="Logo"
              className="w-auto"
            />
          </Link>
        </div>
        <div className="flex w-full flex-col items-center justify-center p-4 lg:w-1/2">
          <Card className="w-full max-w-md">
            <CardHeader className="space-y-1">
              <h2 className="text-center text-2xl font-bold">
                Choose a new password
              </h2>
            </CardHeader>
            <CardContent>
              <Suspense fallback={null}>
                <ResetPasswordContent />
              </Suspense>
            </CardContent>
            <CardFooter>
              <Button variant="outline" className="w-full" asChild>
                <Link href="/login">Back to Login</Link>
              </Button>
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  );
}
