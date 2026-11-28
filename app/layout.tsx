import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Providers from "@/app/providers";
import { Analytics } from "@vercel/analytics/next";

// Configure Inter font with all weights and subsets
const inter = Inter({
  subsets: ["latin", "latin-ext"],
  weight: ["100", "200", "300", "400", "500", "600", "700", "800", "900"],
  variable: "--font-inter",
  display: "swap", // Improves font loading performance
});
// View port configuration
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export const metadata: Metadata = {
  metadataBase: new URL("https://www.ubuntuport.com"),
  title: {
    default: "Ubuntu Logistics - Leading African Logistics Solutions",
    template: "%s | Ubuntu Logistics",
  },
  description:
    "Integrated logistics solutions for Africa's fast-growing market. Container shipping, warehousing, and supply chain management across East Africa.",
  keywords: [
    "logistics",
    "Africa",
    "container shipping",
    "warehousing",
    "supply chain",
    "East Africa",
    "digital freight forwarder",
    "ubuntu",
    "ubuntu port",
    "ubuntu logistics",
    "shipping",
    "shipment",
  ],
  authors: [{ name: "Ubuntu Logistics" }],
  alternates: {
    canonical: "https://www.ubuntuport.com/",
  },
  icons: {
    icon: "/portex.png",
  },
  openGraph: {
    title: "Ubuntu Logistics - Leading African Logistics Solutions",
    url: "https://www.ubuntuport.com",
    siteName: "Ubuntu Logistics",
    images: [
      {
        url: "/portex.png",
        width: 1200,
        height: 630,
        alt: "Ubuntu Logistics - Leading African Logistics Solutions",
      },
    ],
    description:
      "Integrated logistics solutions for Africa's fast-growing market.",
    type: "website",
    locale: "en_US",
  },
  twitter: {
    site: "@ubuntuport",
    creator: "@ubuntuport",
    title: "Ubuntu Logistics - Leading African Logistics Solutions",
    description:
      "Integrated logistics solutions for Africa's fast-growing market.",
    card: "summary_large_image",
    images: ["/portex.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.className}`}>
      {/* <head>
        <link rel="icon" href="/LogoU.png" type="image/png" />
      </head> */}
      <body className={`${inter.className} antialiased`}>
        <Providers>
          <>{children}</>
        </Providers>
      </body>
      <Analytics />
    </html>
  );
}
