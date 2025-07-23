import type {Metadata} from "next";
import {Be_Vietnam_Pro} from "next/font/google";
import "./globals.css";
import {Toaster} from "@/components/ui/sonner";
import {SessionProvider} from "next-auth/react";

const beVietnamPro = Be_Vietnam_Pro({
  subsets: ["latin"],
  weight: ["100", "200", "300", "400", "500", "600", "700", "800", "900"],
});

export const metadata: Metadata = {
  title: "UbuntuPortal - Your Logistics Hub",
  description: "Explore a wide range of products from verified sellers.",
};

export default function RootLayout({
                                     children,
                                   }: Readonly<{
  children: React.ReactNode;
}>) {
  return (
      <html lang="en" className={beVietnamPro.className}>
      <SessionProvider>
        <body>
        <main>{children}</main>
        <Toaster/>
        </body>
      </SessionProvider>
      </html>
  );
}
