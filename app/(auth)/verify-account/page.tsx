"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Icons } from "@/components/ui/icons";

export default function VerifyAccount() {
  const router = useRouter();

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
            Verify Your Account
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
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
