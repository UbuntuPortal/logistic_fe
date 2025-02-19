"use client";
import React, { useState } from "react";
import Header from "@/components/Dashboard/Layouts/Header";
import Sidebar from "@/components/Dashboard/Layouts/Sidebar";

export default function Rootayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [isSidebarOpen, setSidebarOpen] = useState(false);

  const toggleSidebar = () => setSidebarOpen(!isSidebarOpen);

  return (
    <main className="bg-gray-100 min-h-screen ">
      <div className="h-screen flex">
        <Sidebar isOpen={isSidebarOpen} toggleSidebar={toggleSidebar} />
        <div className="w-full  overflow-hidden flex flex-col p-4">
          <Header toggleSidebar={toggleSidebar} />
          <section className="mt-16 py-8 overflow-auto flex-1 hide-scrollbar">
            {children}
          </section>
        </div>
      </div>
    </main>
  );
}
