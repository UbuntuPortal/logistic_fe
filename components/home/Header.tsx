"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Search,
  MapPin,
  Globe,
  Menu,
  X,
  Phone,
  Mail,
  ChevronDown,
  Truck,
  Package,
  Warehouse,
  Navigation
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

export default function Header() {
  const [isSearchExpanded, setIsSearchExpanded] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  // Handle scroll effect
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const services = [
    { name: "Container Shipping", icon: Package, href: "/services/container" },
    { name: "Warehousing", icon: Warehouse, href: "/services/warehouse" },
    { name: "Freight Transport", icon: Truck, href: "/services/freight" },
    { name: "Route Optimization", icon: Navigation, href: "/services/routes" },
  ];

  const locations = [
    "Kenya - Nairobi",
    "Tanzania - Dar es Salaam",
    "Uganda - Kampala",
    "Rwanda - Kigali",
    "Ethiopia - Addis Ababa"
  ];

  return (
      <>
        {/* Top Bar */}
        <div className="bg-gradient-to-r from-gray-800 to-gray-900 text-white py-2 hidden md:block">
          <div className="container mx-auto px-4">
            <div className="flex justify-between items-center text-sm">
              <div className="flex items-center space-x-6">
                <div className="flex items-center space-x-2">
                  <Phone className="h-4 w-4" />
                  <span>+254 700 123 456</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Mail className="h-4 w-4" />
                  <span>info@ubuntulogistics.com</span>
                </div>
              </div>
              <div className="flex items-center space-x-4">
                <span className="text-gray-300">Follow us:</span>
                <div className="flex space-x-3">
                  <Link href="#" className="hover:text-orange-400 transition-colors">
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M24 4.557c-.883.392-1.832.656-2.828.775 1.017-.609 1.798-1.574 2.165-2.724-.951.564-2.005.974-3.127 1.195-.897-.957-2.178-1.555-3.594-1.555-3.179 0-5.515 2.966-4.797 6.045-4.091-.205-7.719-2.165-10.148-5.144-1.29 2.213-.669 5.108 1.523 6.574-.806-.026-1.566-.247-2.229-.616-.054 2.281 1.581 4.415 3.949 4.89-.693.188-1.452.232-2.224.084.626 1.956 2.444 3.379 4.6 3.419-2.07 1.623-4.678 2.348-7.29 2.04 2.179 1.397 4.768 2.212 7.548 2.212 9.142 0 14.307-7.721 13.995-14.646.962-.695 1.797-1.562 2.457-2.549z"/>
                    </svg>
                  </Link>
                  <Link href="#" className="hover:text-orange-400 transition-colors">
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M22.46 6c-.77.35-1.6.58-2.46.69.88-.53 1.56-1.37 1.88-2.38-.83.5-1.75.85-2.72 1.05C18.37 4.5 17.26 4 16 4c-2.35 0-4.27 1.92-4.27 4.29 0 .34.04.67.11.98C8.28 9.09 5.11 7.38 3 4.79c-.37.63-.58 1.37-.58 2.15 0 1.49.75 2.81 1.91 3.56-.71 0-1.37-.2-1.95-.5v.03c0 2.08 1.48 3.82 3.44 4.21a4.22 4.22 0 0 1-1.93.07 4.28 4.28 0 0 0 4 2.98 8.521 8.521 0 0 1-5.33 1.84c-.34 0-.68-.02-1.02-.06C3.44 20.29 5.7 21 8.12 21 16 21 20.33 14.46 20.33 8.79c0-.19 0-.37-.01-.56.84-.6 1.56-1.36 2.14-2.23z"/>
                    </svg>
                  </Link>
                  <Link href="#" className="hover:text-orange-400 transition-colors">
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
                    </svg>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Main Header */}
        <header
            className={cn(
                "sticky top-0 z-50 w-full border-b bg-white transition-all duration-300",
                scrolled ? "shadow-lg" : "shadow-sm"
            )}
        >
          <div className="container mx-auto px-4">
            <div className="flex h-20 items-center justify-between">
              {/* Logo */}
              <Link href="/" className="flex items-center space-x-3 group">
                <div className="relative">
                  <Image
                      src="/LogoU.png"
                      alt="Ubuntu Logistics"
                      height={50}
                      width={50}
                      priority
                      className="group-hover:scale-110 transition-transform duration-300"
                  />
                </div>
                <div className="hidden sm:block">
                  <div className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-red-600">
                    UBUNTU
                  </div>
                  <div className="text-sm text-gray-600 font-medium -mt-1">
                    LOGISTICS
                  </div>
                </div>
              </Link>

              {/* Desktop Navigation */}
              <nav className="hidden lg:flex items-center space-x-8">
                <Link
                    href="/"
                    className="text-gray-700 hover:text-orange-600 font-medium transition-colors duration-200"
                >
                  Home
                </Link>

                {/* Services Dropdown */}
                <DropdownMenu>
                  <DropdownMenuTrigger className="flex items-center space-x-1 text-gray-700 hover:text-orange-600 font-medium transition-colors duration-200">
                    <span>Services</span>
                    <ChevronDown className="h-4 w-4" />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="w-56 p-2">
                    {services.map((service) => (
                        <DropdownMenuItem key={service.name} asChild>
                          <Link
                              href={service.href}
                              className="flex items-center space-x-3 p-3 rounded-lg hover:bg-orange-50 transition-colors duration-200"
                          >
                            <service.icon className="h-5 w-5 text-orange-600" />
                            <span>{service.name}</span>
                          </Link>
                        </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>

                <Link
                    href="/about"
                    className="text-gray-700 hover:text-orange-600 font-medium transition-colors duration-200"
                >
                  About
                </Link>

                <Link
                    href="/contact"
                    className="text-gray-700 hover:text-orange-600 font-medium transition-colors duration-200"
                >
                  Contact
                </Link>
              </nav>

              {/* Desktop Actions */}
              <div className="hidden lg:flex items-center space-x-4">
                {/* Location Selector */}
                <DropdownMenu>
                  <DropdownMenuTrigger className="flex items-center space-x-2 text-gray-600 hover:text-orange-600 transition-colors duration-200">
                    <MapPin className="h-4 w-4" />
                    <span className="text-sm font-medium">Location</span>
                    <ChevronDown className="h-4 w-4" />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent>
                    {locations.map((location) => (
                        <DropdownMenuItem key={location}>
                          {location}
                        </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>

                {/* Search */}
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                  <Input
                      type="search"
                      placeholder="Search services..."
                      className="w-64 pl-9 bg-gray-50 border-gray-200 focus:border-orange-500 focus:ring-orange-500"
                  />
                </div>

                {/* CTA Button */}
                <Button className="bg-gradient-to-r from-orange-500 to-red-600 hover:from-orange-600 hover:to-red-700 text-white px-6 py-2 rounded-full font-semibold shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300">
                  Get Quote
                </Button>
              </div>

              {/* Mobile Menu */}
              <div className="flex items-center lg:hidden space-x-2">
                {/* Mobile Search */}
                {isSearchExpanded ? (
                    <div className="absolute inset-x-0 top-0 bg-white h-20 flex items-center px-4 z-20 border-b">
                      <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                        <Input
                            type="search"
                            placeholder="Search services..."
                            className="w-full pl-9 pr-4"
                            autoFocus
                        />
                      </div>
                      <Button
                          variant="ghost"
                          size="icon"
                          className="ml-2"
                          onClick={() => setIsSearchExpanded(false)}
                      >
                        <X className="h-5 w-5" />
                      </Button>
                    </div>
                ) : (
                    <>
                      <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => setIsSearchExpanded(true)}
                      >
                        <Search className="h-5 w-5" />
                      </Button>

                      <Sheet>
                        <SheetTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <Menu className="h-5 w-5" />
                          </Button>
                        </SheetTrigger>
                        <SheetContent side="right" className="w-80 bg-white">
                          <SheetHeader className="border-b pb-4">
                            <div className="flex items-center space-x-3">
                              <Image
                                  src="/LogoU.png"
                                  alt="Ubuntu Logistics"
                                  height={40}
                                  width={40}
                              />
                              <SheetTitle className="text-left text-xl">
                                Ubuntu Logistics
                              </SheetTitle>
                            </div>
                          </SheetHeader>

                          <div className="mt-6 space-y-6">
                            {/* Navigation Links */}
                            <div className="space-y-4">
                              <Link
                                  href="/"
                                  className="block py-2 text-lg font-medium text-gray-700 hover:text-orange-600 transition-colors"
                              >
                                Home
                              </Link>

                              <div className="space-y-2">
                                <div className="text-lg font-medium text-gray-700 mb-2">Services</div>
                                {services.map((service) => (
                                    <Link
                                        key={service.name}
                                        href={service.href}
                                        className="flex items-center space-x-3 py-2 pl-4 text-gray-600 hover:text-orange-600 transition-colors"
                                    >
                                      <service.icon className="h-4 w-4" />
                                      <span>{service.name}</span>
                                    </Link>
                                ))}
                              </div>

                              <Link
                                  href="/about"
                                  className="block py-2 text-lg font-medium text-gray-700 hover:text-orange-600 transition-colors"
                              >
                                About
                              </Link>

                              <Link
                                  href="/contact"
                                  className="block py-2 text-lg font-medium text-gray-700 hover:text-orange-600 transition-colors"
                              >
                                Contact
                              </Link>
                            </div>

                            {/* Contact Info */}
                            <div className="border-t pt-6 space-y-4">
                              <div className="flex items-center space-x-3">
                                <Phone className="h-5 w-5 text-orange-600" />
                                <span className="text-gray-700">+254 700 123 456</span>
                              </div>
                              <div className="flex items-center space-x-3">
                                <Mail className="h-5 w-5 text-orange-600" />
                                <span className="text-gray-700">info@ubuntulogistics.com</span>
                              </div>
                            </div>

                            {/* CTA Button */}
                            <Button className="w-full bg-gradient-to-r from-orange-500 to-red-600 hover:from-orange-600 hover:to-red-700 text-white py-3 rounded-full font-semibold">
                              Get Quote
                            </Button>
                          </div>
                        </SheetContent>
                      </Sheet>
                    </>
                )}
              </div>
            </div>
          </div>
        </header>
      </>
  );
}