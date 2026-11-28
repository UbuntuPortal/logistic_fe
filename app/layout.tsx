import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";
import Providers from "@/app/providers";

// Configure Inter font with all weights and subsets
const inter = Inter({
  subsets: ["latin", "latin-ext"],
  weight: ["100", "200", "300", "400", "500", "600", "700", "800", "900"],
  variable: "--font-inter",
  display: "swap", // Improves font loading performance
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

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

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.className}`}>
      <head>
        <link rel="icon" href="/LogoU.png" type="image/png" />
      </head>
      <body className={`${inter.className} antialiased`}>
        <Providers>
          <>{children}</>
          <Toaster />
        </Providers>
      </body>
    </html>
  );
}
