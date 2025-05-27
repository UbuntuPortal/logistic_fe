// "use client";
// import React from "react";
// import Link from "next/link";
// import { useRouter, usePathname } from "next/navigation"; // Import usePathname
// import {
//   ChartColumn,
//   User,
//   HomeIcon,
//   ShoppingCart,
//   ShipWheel,
//   SlidersHorizontalIcon,
//   Cable,
//   MessageSquareText,
// } from "lucide-react";
// import Image from "next/image";

// interface SidebarProps {
//   isOpen: boolean;
//   toggleSidebar: () => void;
// }

// export default function Sidebar({ isOpen, toggleSidebar }: SidebarProps) {
//   const router = useRouter();
//   console.log(router);
//   const pathname = usePathname(); // Get current path
//   const menuItems = [
//     { name: "Dashboard", icon: HomeIcon, href: "/dashboard" },

//     { name: "Request", icon: User, href: "/request" },
//     { name: "Shipments", icon: ShipWheel, href: "/shipments" },
//     {
//       name: "Vendors/LSPs",
//       icon: ShoppingCart,
//       href: "/vendors-lsp",
//     },
//     {
//       name: "Workflows",
//       icon: Cable,
//       href: "/workflows",
//     },
//     {
//       name: "Analytics",
//       icon: ChartColumn,
//       href: "/analytics",
//     },
//     {
//       name: "Settings",
//       icon: SlidersHorizontalIcon,
//       href: "/settings",
//     },
//     {
//       name: "Help Center",
//       icon: MessageSquareText,
//       href: "/help-center",
//     },
//   ];

//   const isActive = (href: string) => pathname === href;

//   return (
//     <div
//       className={`bg-white text-black w-fit h-screen p-4   flex flex-col justify-between fixed z-30 md:static transform ${
//         isOpen ? "translate-x-0" : "-translate-x-full"
//       } md:translate-x-0 transition-transform duration-300 ease-in-out`}
//     >
//       <div>
//         <div className="mb-2 flex justify-between items-center">
//           <div>
//             <Image
//               width={100}
//               height={200}
//               src="/Logo_complete.png"
//               alt="logo"
//               className="w-48 my-4"
//             />
//           </div>
//           {/* Close button inside sidebar */}
//           <button
//             onClick={toggleSidebar}
//             className="p-2 text-gray-600 md:hidden"
//           >
//             <span className="sr-only">Close sidebar</span>✖
//           </button>
//         </div>
//         <div className="text-center text-sm text-gray-500"></div>
//         <nav className="mt-4">
//           <ul className="space-y-2">
//             {menuItems.map((item) => (
//               <li key={item.name} className="relative text-[#464255]">
//                 <Link href={item.href} onClick={toggleSidebar}>
//                   <div
//                     className={`flex items-center font-medium ml-4 mr-2 p-1.5 rounded-md transition-colors duration-200 relative ${
//                       isActive(item.href)
//                         ? "bg-[#5899b9] text-base  text-white"
//                         : "text-[#464255] text-sm hover:bg-gray-200"
//                     }`}
//                   >
//                     <item.icon className="h-5 w-5 mr-3" />
//                     <span>{item.name}</span>
//                   </div>
//                 </Link>
//               </li>
//             ))}
//           </ul>
//         </nav>
//       </div>
//       <div className="h-96"></div>
//       <hr className="text-gray-600" />
//       <footer className="text-center mt-4 text-gray-500">
//         UbuntuPortal © 2024
//         <br />
//         All Rights Reserved
//       </footer>
//     </div>
//   );
// }

"use client";
import React from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import Image from "next/image";
import { X } from "lucide-react";

// Define types for the menu items
export interface MenuItem {
  name: string;
  icon: React.ComponentType<{ className?: string }>;
  href: string;
}

interface SidebarProps {
  isOpen: boolean;
  toggleSidebar: () => void;
  menuItems: MenuItem[];
  logo?: {
    src: string;
    alt: string;
    width?: number;
    height?: number;
  };
  footerText?: {
    copyright: string;
    rightsReserved: string;
  };
}

export default function Sidebar({
  isOpen,
  toggleSidebar,
  menuItems,
  logo = {
    src: "/Logo_complete.png",
    alt: "logo",
    width: 100,
    height: 200,
  },
  footerText = {
    copyright: `UbuntuPortal © ${new Date().getFullYear()}`,
    rightsReserved: "All Rights Reserved",
  },
}: SidebarProps) {
  const router = useRouter();
  const pathname = usePathname();

  const isActive = (href: string) => pathname === href;

  return (
    <div
      className={`bg-white text-black w-fit h-screen p-4 flex flex-col justify-between fixed z-30 md:static transform ${
        isOpen ? "translate-x-0" : "-translate-x-full"
      } md:translate-x-0 transition-transform duration-300 ease-in-out`}
    >
      <div>
        <div className="mb-2 flex justify-between items-center">
          <div>
            <Image
              width={logo.width || 100}
              height={logo.height || 200}
              src={logo.src}
              alt={logo.alt}
              className="w-48 my-4"
            />
          </div>
          {/* Close button inside sidebar */}
          <button
            onClick={toggleSidebar}
            className="p-2 text-gray-600 md:hidden"
          >
            <span className="sr-only">Close sidebar</span>
            <X className="" />
          </button>
        </div>
        <div className="text-center text-sm text-gray-500"></div>
        <nav className="mt-4">
          <ul className="space-y-2">
            {menuItems.map((item) => (
              <li key={item.name} className="relative text-[#464255]">
                <Link href={item.href} onClick={toggleSidebar}>
                  <div
                    className={`flex items-center font-medium ml-4 mr-2 p-1.5 rounded-md transition-colors duration-200 relative ${
                      isActive(item.href)
                        ? "bg-[#5899b9] text-base text-white"
                        : "text-[#464255] text-sm hover:bg-gray-200"
                    }`}
                  >
                    <item.icon className="h-5 w-5 mr-3" />
                    <span>{item.name}</span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div className="h-96"></div>
      <hr className="text-gray-600" />
      <footer className="text-center mt-4 text-gray-500">
        {footerText.copyright}
        <br />
        {footerText.rightsReserved}
      </footer>
    </div>
  );
}
