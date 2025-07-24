"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Search,
  Menu,
  X,
  ChevronDown,
  Truck,
  Package,
  Warehouse,
  Navigation,
  ArrowRight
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
    {
      name: "Container Shipping",
      icon: Package,
      href: "/services/container",
      description: "Ocean freight solutions across Africa"
    },
    {
      name: "Warehousing Solutions",
      icon: Warehouse,
      href: "/services/warehouse",
      description: "Strategic distribution centers"
    },
    {
      name: "Freight Transport",
      icon: Truck,
      href: "/services/freight",
      description: "Road transport and logistics"
    },
    {
      name: "Route Optimization",
      icon: Navigation,
      href: "/services/routes",
      description: "AI-powered route planning"
    },
  ];

  return (
      <header
          className={cn(
              "sticky top-0 z-50 w-full bg-white border-b border-gray-200 transition-all duration-300",
              scrolled ? "shadow-lg backdrop-blur-sm bg-white/95" : "shadow-sm"
          )}
      >
        <div className="container mx-auto px-4">
          <div className="flex h-16 items-center justify-between">
            {/* Logo */}
            <Link href="/" className="flex items-center space-x-3 group">
              <div className="relative">
                <Image
                    src="/LogoU.png"
                    alt="Ubuntu Logistics"
                    height={40}
                    width={40}
                    priority
                    className="group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              <div className="hidden sm:block">
                <div className="text-xl font-bold text-gray-900">
                  Ubuntu<span className="text-primary-600">Logistics</span>
                </div>
              </div>
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden lg:flex items-center space-x-8">
              <Link
                  href="/"
                  className="text-gray-700 hover:text-primary-600 font-medium transition-colors duration-200 text-sm"
              >
                Home
              </Link>

              {/* Services Dropdown */}
              <DropdownMenu>
                <DropdownMenuTrigger className="flex items-center space-x-1 text-gray-700 hover:text-primary-600 font-medium transition-colors duration-200 text-sm">
                  <span>Services</span>
                  <ChevronDown className="h-4 w-4" />
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-72 p-4 shadow-xl border-0" align="start">
                  <div className="space-y-2">
                    {services.map((service) => (
                        <DropdownMenuItem key={service.name} asChild className="p-0">
                          <Link
                              href={service.href}
                              className="flex items-start space-x-3 p-3 rounded-lg hover:bg-primary-50 transition-colors duration-200 group"
                          >
                            <div className="bg-primary-100 p-2 rounded-lg group-hover:bg-primary-200 transition-colors">
                              <service.icon className="h-4 w-4 text-primary-600" />
                            </div>
                            <div className="flex-1">
                              <div className="font-semibold text-gray-900 text-sm mb-1">
                                {service.name}
                              </div>
                              <div className="text-xs text-gray-600">
                                {service.description}
                              </div>
                            </div>
                            <ArrowRight className="h-4 w-4 text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                          </Link>
                        </DropdownMenuItem>
                    ))}
                  </div>
                  <div className="border-t pt-3 mt-3">
                    <Link
                        href="/services"
                        className="flex items-center justify-center text-primary-600 hover:text-primary-700 font-semibold text-sm py-2 rounded-lg hover:bg-primary-50 transition-colors"
                    >
                      View all services
                      <ArrowRight className="h-4 w-4 ml-1" />
                    </Link>
                  </div>
                </DropdownMenuContent>
              </DropdownMenu>

              <Link
                  href="/platform"
                  className="text-gray-700 hover:text-primary-600 font-medium transition-colors duration-200 text-sm"
              >
                Platform
              </Link>

              <Link
                  href="/about"
                  className="text-gray-700 hover:text-primary-600 font-medium transition-colors duration-200 text-sm"
              >
                About
              </Link>

              <Link
                  href="/contact"
                  className="text-gray-700 hover:text-primary-600 font-medium transition-colors duration-200 text-sm"
              >
                Contact
              </Link>
            </nav>

            {/* Desktop Actions */}
            <div className="hidden lg:flex items-center space-x-4">
              {/* Search */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                <Input
                    type="search"
                    placeholder="Search..."
                    className="w-48 pl-9 h-9 bg-gray-50 border-gray-200 focus:border-primary-500 focus:ring-primary-500 text-sm"
                />
              </div>

              {/* Track Shipment */}
              <Button
                  variant="ghost"
                  className="text-gray-700 hover:text-primary-600 hover:bg-primary-50 font-medium text-sm"
              >
                Track Shipment
              </Button>

              {/* CTA Button */}
              <Button className="bg-primary-600 hover:bg-primary-700 text-white px-6 h-9 rounded-full font-semibold text-sm shadow-sm hover:shadow-md transition-all duration-300">
                Get Quote
              </Button>
            </div>

            {/* Mobile Menu */}
            <div className="flex items-center lg:hidden">
              <Sheet>
                <SheetTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-9 w-9">
                    <Menu className="h-5 w-5" />
                  </Button>
                </SheetTrigger>
                <SheetContent side="right" className="w-80 bg-white p-0">
                  <SheetHeader className="border-b p-6">
                    <div className="flex items-center space-x-3">
                      <Image
                          src="/LogoU.png"
                          alt="Ubuntu Logistics"
                          height={32}
                          width={32}
                      />
                      <SheetTitle className="text-left text-lg font-bold">
                        Ubuntu<span className="text-primary-600">Logistics</span>
                      </SheetTitle>
                    </div>
                  </SheetHeader>

                  <div className="p-6 space-y-6">
                    {/* Search */}
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                      <Input
                          type="search"
                          placeholder="Search..."
                          className="w-full pl-9 bg-gray-50 border-gray-200"
                      />
                    </div>

                    {/* Navigation Links */}
                    <div className="space-y-1">
                      <Link
                          href="/"
                          className="block py-3 text-gray-700 hover:text-primary-600 font-medium transition-colors"
                      >
                        Home
                      </Link>

                      <div className="py-2">
                        <div className="text-gray-900 font-semibold mb-3">Services</div>
                        <div className="space-y-1 pl-4">
                          {services.map((service) => (
                              <Link
                                  key={service.name}
                                  href={service.href}
                                  className="flex items-center space-x-3 py-2 text-gray-600 hover:text-primary-600 transition-colors"
                              >
                                <service.icon className="h-4 w-4" />
                                <span className="text-sm">{service.name}</span>
                              </Link>
                          ))}
                        </div>
                      </div>

                      <Link
                          href="/platform"
                          className="block py-3 text-gray-700 hover:text-primary-600 font-medium transition-colors"
                      >
                        Platform
                      </Link>

                      <Link
                          href="/about"
                          className="block py-3 text-gray-700 hover:text-primary-600 font-medium transition-colors"
                      >
                        About
                      </Link>

                      <Link
                          href="/contact"
                          className="block py-3 text-gray-700 hover:text-primary-600 font-medium transition-colors"
                      >
                        Contact
                      </Link>
                    </div>

                    {/* CTA Buttons */}
                    <div className="space-y-3 pt-4 border-t">
                      <Button
                          variant="outline"
                          className="w-full border-gray-300 text-gray-700 hover:border-primary-600 hover:text-primary-600"
                      >
                        Track Shipment
                      </Button>
                      <Button className="w-full bg-primary-600 hover:bg-primary-700 text-white font-semibold">
                        Get Quote
                      </Button>
                    </div>
                  </div>
                </SheetContent>
              </Sheet>
            </div>
          </div>
        </div>
      </header>
  );
}