import Footer from "@/components/home/Footer";
import Header from "@/components/home/Header";
import type { Metadata } from "next";
export const metadata: Metadata = {
  title: "UbuntuPortal - Your Logistics Hub",
  description: "Explore a wide range of products from verified sellers.",
};

export default function HomeLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <main>
      <Header />
      <main>{children}</main>
      <Footer />
    </main>
  );
}
