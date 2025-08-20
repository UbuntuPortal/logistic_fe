"use client";
import type React from "react";

export default function TrackingLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <div className="min-h-screen bg-[#f3f2f7]">{children}</div>;
}
