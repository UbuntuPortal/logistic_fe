import React from "react";

export default function ShipmentsLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <main className="min-h-screen bg-gray-100">{children}</main>;
}
