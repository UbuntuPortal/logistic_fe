import Footer from "@/components/home/Footer";
import Header from "@/components/home/Header";
import type { Metadata } from "next";
import BackToTopButton from "@/components/home/BackToTopButton";

export const metadata: Metadata = {
  title: "Ubuntu Logistics - Leading African Logistics Solutions",
  description:
    "Integrated logistics solutions for Africa's fast-growing market. Container shipping, warehousing, and supply chain management across East Africa.",
  keywords:
    "logistics, Africa, container shipping, warehousing, supply chain, East Africa, Ubuntu Logistics",
  authors: [{ name: "Ubuntu Logistics" }],
  openGraph: {
    title: "Ubuntu Logistics - Leading African Logistics Solutions",
    description:
      "Integrated logistics solutions for Africa's fast-growing market.",
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "Ubuntu Logistics - Leading African Logistics Solutions",
    description:
      "Integrated logistics solutions for Africa's fast-growing market.",
  },
  robots: "index, follow",
};

export default function HomeLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      <Header />

      <div id="main-content" className="min-h-screen">
        {children}
      </div>

      <Footer />

      <BackToTopButton />
    </>
  );
}
