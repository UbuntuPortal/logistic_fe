import type { Metadata } from "next";
export const metadata: Metadata = {
  title: "UbuntuPortal - Your E-Commerce Hub",
  description: "Explore a wide range of products from verified sellers.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
