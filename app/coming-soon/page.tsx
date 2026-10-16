"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, Clock, Mail, Bell } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useState } from "react";

export default function ComingSoonPage() {
  const [email, setEmail] = useState("");
  const [isSubscribed, setIsSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      setIsSubscribed(true);
      setEmail("");
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-primary-50 to-white p-4">
      <div className="w-full max-w-2xl space-y-8 text-center">
        {/* Logo */}
        <div className="flex items-center justify-center space-x-3">
          <Image
            src="/LogoU.png"
            alt="Ubuntu Logistics"
            width={48}
            height={48}
          />
          <div className="text-2xl font-bold text-primary-800">
            Ubuntu<span className="text-primary-600">Logistics</span>
          </div>
        </div>

        {/* Coming Soon Icon */}
        <div className="flex justify-center">
          <div className="rounded-full bg-primary-100 p-6">
            <Clock className="h-16 w-16 text-primary-600" />
          </div>
        </div>

        {/* Main Content */}
        <div className="space-y-4">
          <h1 className="text-4xl font-bold text-gray-900 md:text-5xl">
            Coming Soon
          </h1>
          <p className="mx-auto max-w-lg text-xl text-gray-600">
            We&rsquo;re working hard to bring you something amazing. This page
            is under construction.
          </p>
          <p className="text-gray-500">
            Stay tuned for updates and be the first to know when we launch!
          </p>
        </div>

        {/* Newsletter Signup */}
        <div className="mx-auto max-w-md rounded-lg bg-white p-6 shadow-lg">
          {!isSubscribed ? (
            <form onSubmit={handleSubscribe} className="space-y-4">
              <div className="flex items-center justify-center space-x-2 text-primary-600">
                <Mail className="h-5 w-5" />
                <span className="font-semibold">Get Notified</span>
              </div>
              <div className="space-y-3">
                <Input
                  type="email"
                  placeholder="Enter your email address"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  required
                  className="w-full"
                />
                <Button
                  type="submit"
                  className="w-full bg-primary-600 text-white hover:bg-primary-700"
                >
                  Notify Me When Ready
                </Button>
              </div>
            </form>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center justify-center space-x-2 text-green-600">
                <Bell className="h-5 w-5" />
                <span className="font-semibold">You&rsquo;re on the list!</span>
              </div>
              <p className="text-sm text-gray-600">
                We&rsquo;ll notify you as soon as this feature is available.
              </p>
            </div>
          )}
        </div>

        {/* Back to Home */}
        <div className="pt-4">
          <Link href="/">
            <Button
              variant="outline"
              className="inline-flex items-center space-x-2"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back to Home</span>
            </Button>
          </Link>
        </div>

        {/* Footer */}
        <div className="pt-8 text-sm text-gray-500">
          © {new Date().getFullYear()} Ubuntu Logistics. All rights reserved.
        </div>
      </div>
    </div>
  );
}
