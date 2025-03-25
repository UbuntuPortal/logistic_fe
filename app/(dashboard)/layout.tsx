"use client";
import React, { useState } from "react";
import Header from "@/components/Dashboard/Layouts/Header";
import Sidebar from "@/components/Dashboard/Layouts/Sidebar";
import { usePathname } from "next/navigation";

export default function Rootayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [isSidebarOpen, setSidebarOpen] = useState(false);

  const toggleSidebar = () => setSidebarOpen(!isSidebarOpen);
  const pathname = usePathname();

  const excludePaths = ["/vendors-lsp/add-vendor"];
  const shouldExclude = excludePaths.includes(pathname);

  return (
    <main className="bg-gray-100 min-h-screen ">
      <div className="h-screen flex">
        {!shouldExclude && (
          <Sidebar isOpen={isSidebarOpen} toggleSidebar={toggleSidebar} />
        )}
        <div className="w-full  overflow-hidden flex flex-col p-4">
          {!shouldExclude && <Header toggleSidebar={toggleSidebar} />}
          <section className="mt-16 py-8 overflow-auto flex-1 hide-scrollbar">
            {children}
          </section>
        </div>
      </div>
    </main>
  );
}
