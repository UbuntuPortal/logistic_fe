import type {Metadata} from "next";
import {Inter} from "next/font/google";
import "./globals.css";
import {Toaster} from "@/components/ui/sonner";
import {SessionProvider} from "next-auth/react";

// Configure Inter font with all weights and subsets
const inter = Inter({
  subsets: ["latin", "latin-ext"],
  weight: ["100", "200", "300", "400", "500", "600", "700", "800", "900"],
  variable: "--font-inter",
  display: "swap", // Improves font loading performance
});

export const metadata: Metadata = {
  title: "Ubuntu Logistics - Leading African Logistics Solutions",
  description: "Integrated logistics solutions for Africa's fast-growing market. Container shipping, warehousing, and supply chain management across East Africa.",
  keywords: "logistics, Africa, container shipping, warehousing, supply chain, East Africa, Ubuntu Logistics",
  authors: [{name: "Ubuntu Logistics"}],
  openGraph: {
    title: "Ubuntu Logistics - Leading African Logistics Solutions",
    description: "Integrated logistics solutions for Africa's fast-growing market.",
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "Ubuntu Logistics - Leading African Logistics Solutions",
    description: "Integrated logistics solutions for Africa's fast-growing market.",
  },
  viewport: "width=device-width, initial-scale=1",
  robots: "index, follow",
};

export default function RootLayout({
                                     children,
                                   }: Readonly<{
  children: React.ReactNode;
}>) {
  return (
      <html lang="en" className={`${inter.variable} ${inter.className}`}>
      <head>
        <link rel="icon" href="/LogoU.png" type="image/png"/>
      </head>
      <body className={`${inter.className} antialiased`}>
      <SessionProvider>
        <>{children}</>
        <Toaster/>
      </SessionProvider>
      </body>
      </html>
  );
}