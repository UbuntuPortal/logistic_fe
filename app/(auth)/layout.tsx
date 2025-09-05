import type { Metadata } from "next";
import Logo from "@/components/shared/Logo";
import BackButton from "@/components/shared/BackButton";

export const metadata: Metadata = {
  title: "UbuntuPortal - Your Logistics Hub",
  description: "Explore a wide range of products from verified sellers.",
};

function AuthLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="min-h-screen">
      <nav className="bg-primary shadow">
        <div className="container mx-auto flex items-center justify-between p-4 sm:p-4 lg:p-6">
          <Logo />
          <BackButton />
        </div>
      </nav>

      <div className="flex h-[90vh] flex-col items-center justify-center gap-8">
        {children}
      </div>
    </div>
  );
}

export default AuthLayout;
