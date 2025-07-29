// import Footer from "@/components/home/Footer";
// import Header from "@/components/home/Header";
// import type { Metadata } from "next";
// import BackToTopButton from "@/components/home/BackToTopButton";

// export const metadata: Metadata = {
//   title: "Ubuntu Logistics - Leading African Logistics Solutions",
//   description:
//     "Integrated logistics solutions for Africa's fast-growing market. Container shipping, warehousing, and supply chain management across East Africa.",
//   keywords:
//     "logistics, Africa, container shipping, warehousing, supply chain, East Africa, Ubuntu Logistics",
//   authors: [{ name: "Ubuntu Logistics" }],
//   openGraph: {
//     title: "Ubuntu Logistics - Leading African Logistics Solutions",
//     description:
//       "Integrated logistics solutions for Africa's fast-growing market.",
//     type: "website",
//     locale: "en_US",
//   },
//   twitter: {
//     card: "summary_large_image",
//     title: "Ubuntu Logistics - Leading African Logistics Solutions",
//     description:
//       "Integrated logistics solutions for Africa's fast-growing market.",
//   },
//   viewport: "width=device-width, initial-scale=1",
//   robots: "index, follow",
// };

// export default function HomeLayout({
//   children,
// }: Readonly<{
//   children: React.ReactNode;
// }>) {
//   return (
//     <html lang="en" className="scroll-smooth">
//       <head>
//         <link rel="icon" href="/LogoU.png" type="image/png" />
//       </head>
//       <body className=" overflow-x-hidden">
//         <a
//           href="#main-content"
//           className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 bg-orange-600 text-white px-4 py-2 rounded-md z-50"
//         >
//           Skip to main content
//         </a>

//         <Header />

//         <main id="main-content" className="min-h-screen">
//           {children}
//         </main>

//         <Footer />

//         <BackToTopButton />

//         {/* Back to Top Script */}
//         <script
//           dangerouslySetInnerHTML={{
//             __html: `
//               window.addEventListener('scroll', function() {
//                 const backToTopBtn = document.getElementById('back-to-top');
//                 if (window.pageYOffset > 300) {
//                   backToTopBtn.classList.remove('opacity-0', 'invisible');
//                   backToTopBtn.classList.add('opacity-100', 'visible');
//                 } else {
//                   backToTopBtn.classList.add('opacity-0', 'invisible');
//                   backToTopBtn.classList.remove('opacity-100', 'visible');
//                 }
//               });
//             `,
//           }}
//         />
//       </body>
//     </html>
//   );
// }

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
  viewport: "width=device-width, initial-scale=1",
  robots: "index, follow",
};

export default function HomeLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth">
      <head>
        <link rel="icon" href="/LogoU.png" type="image/png" />
      </head>
      <body className="overflow-x-hidden">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 bg-orange-600 text-white px-4 py-2 rounded-md z-50"
        >
          Skip to main content
        </a>

        <Header />

        <main id="main-content" className="min-h-screen">
          {children}
        </main>

        <Footer />

        <BackToTopButton />
      </body>
    </html>
  );
}
