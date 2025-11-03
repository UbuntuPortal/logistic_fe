"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { ForgotPasswordForm } from "@/components/auth/ForgotPasswordForm";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";

export default function ForgotPasswordPage() {
  return (
    <div className="flex min-h-screen w-full flex-col overflow-hidden bg-gradient-to-br from-gray-100 to-gray-200">
      <ToastContainer />
      <div className="flex flex-1">
        {/* Left side - Image */}
        <div className="hidden w-1/2 flex-col items-center justify-center p-4 lg:flex">
          <Link href="/" className="mb-4">
            <Image
              src="/logo_complete.png"
              width={80}
              height={16}
              alt="Logo"
              className="w-auto"
            />
          </Link>
          <Image
            src="/buy (1).png"
            width={700}
            height={80}
            alt="Buy illustration"
            className="h-auto w-4/5 object-contain"
            priority
          />
        </div>

        {/* Right side - Reset Password Form */}
        <div className="flex w-full flex-col items-center justify-center p-4 lg:w-1/2">
          <Card className="w-full max-w-md">
            <CardHeader className="space-y-1">
              <div className="mb-4 flex justify-center">
                <Link href="/">
                  <Image
                    src="/logo_complete.png"
                    width={80}
                    height={16}
                    alt="Logo"
                    className="w-auto"
                  />
                </Link>
              </div>
              <h2 className="text-center text-2xl font-bold">Reset Password</h2>
              <p className="text-center text-sm text-muted-foreground">
                Enter your email to receive password reset instructions
              </p>
            </CardHeader>
            <CardContent>
              <ForgotPasswordForm />
            </CardContent>
            <CardFooter className="flex flex-col space-y-4">
              <Button variant="outline" className="w-full" asChild>
                <Link href="/auth/login">Back to Login</Link>
              </Button>
              <div className="space-y-1 text-center text-sm text-muted-foreground">
                <p className="cursor-pointer hover:underline">
                  Conditions of Use
                </p>
                <p className="cursor-pointer hover:underline">Privacy Notice</p>
                <p className="cursor-pointer hover:underline">Help</p>
              </div>
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  );
}
