"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  ChevronDown,
  Menu,
  Navigation,
  Package,
  Truck,
  Warehouse,
} from "lucide-react";
import { Button } from "@/components/ui/button";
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
      description: "Ocean freight solutions across Africa",
    },
    {
      name: "Warehousing Solutions",
      icon: Warehouse,
      href: "/services/warehouse",
      description: "Strategic distribution centers",
    },
    {
      name: "Freight Transport",
      icon: Truck,
      href: "/services/freight",
      description: "Road transport and logistics",
    },
    {
      name: "Route Optimization",
      icon: Navigation,
      href: "/services/routes",
      description: "AI-powered route planning",
    },
  ];

  return (
    <header
      className={cn(
        "sticky top-0 z-50 w-full bg-primary-900 transition-all duration-300",
        scrolled ? "bg-primary-700 shadow-lg backdrop-blur-sm" : "shadow-sm"
      )}
    >
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <Link href="/" className="group flex items-center space-x-3">
            <div className="relative">
              <Image
                src="/LogoU.png"
                alt="Ubuntu Logistics"
                height={40}
                width={40}
                priority
                className="transition-transform duration-300 group-hover:scale-105"
              />
            </div>
            <div className="hidden sm:block">
              <div className="text-xl font-bold text-white">
                Ubuntu<span className="text-primary-200">Logistics</span>
              </div>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden items-center space-x-8 lg:flex">
            <Link
              href="/"
              className="text-sm font-medium text-white transition-colors duration-200 hover:text-primary-50"
            >
              Home
            </Link>

            {/* Services Dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger className="flex items-center space-x-1 text-sm font-medium text-white transition-colors duration-200 hover:text-primary-50">
                <span>Services</span>
                <ChevronDown className="h-4 w-4" />
              </DropdownMenuTrigger>
              <DropdownMenuContent
                className="w-72 border-0 p-4 shadow-xl"
                align="start"
              >
                <div className="space-y-2">
                  {services.map(service => (
                    <DropdownMenuItem
                      key={service.name}
                      asChild
                      className="p-0"
                    >
                      <Link
                        href={service.href}
                        className="group flex items-start space-x-3 rounded-lg p-3 transition-colors duration-200 hover:bg-primary-50"
                      >
                        <div className="rounded-lg bg-primary-500 p-2 transition-colors group-hover:bg-primary-200">
                          <service.icon className="h-4 w-4 text-primary-50" />
                        </div>
                        <div className="flex-1">
                          <div className="mb-1 text-sm font-semibold text-gray-900">
                            {service.name}
                          </div>
                          <div className="text-xs text-gray-600">
                            {service.description}
                          </div>
                        </div>
                        <ArrowRight className="h-4 w-4 text-gray-400 opacity-0 transition-opacity group-hover:opacity-100" />
                      </Link>
                    </DropdownMenuItem>
                  ))}
                </div>
                <div className="mt-3 border-t pt-3">
                  <Link
                    href="/services"
                    className="flex items-center justify-center rounded-lg py-2 text-sm font-semibold text-primary-600 transition-colors hover:bg-primary-50 hover:text-primary-700"
                  >
                    View all services
                    <ArrowRight className="ml-1 h-4 w-4" />
                  </Link>
                </div>
              </DropdownMenuContent>
            </DropdownMenu>

            <Link
              href="/platform"
              className="text-sm font-medium text-white transition-colors duration-200 hover:text-primary-50"
            >
              Platform
            </Link>

            <Link
              href="/about"
              className="text-sm font-medium text-white transition-colors duration-200 hover:text-primary-50"
            >
              About
            </Link>

            <Link
              href="/contact"
              className="text-sm font-medium text-white transition-colors duration-200 hover:text-primary-50"
            >
              Contact
            </Link>
          </nav>

          {/* Desktop Actions */}
          <div className="hidden items-center space-x-4 lg:flex">
            {/* Track Shipment */}
            <Button
              variant="ghost"
              className="text-sm font-medium text-white hover:bg-primary-50 hover:text-primary-700"
            >
              Track Shipment
            </Button>

            {/* CTA Button */}
            <Link href="/register">
              <Button className="h-9 bg-primary-50 px-6 text-sm font-semibold text-primary shadow-sm transition-all duration-300 hover:bg-primary-100 hover:shadow-md">
                Get Started
              </Button>
            </Link>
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
                      Ubuntu<span className="text-primary-50">Logistics</span>
                    </SheetTitle>
                  </div>
                </SheetHeader>

                <div className="space-y-6 p-6">
                  {/* Navigation Links */}
                  <div className="space-y-1">
                    <Link
                      href="/"
                      className="block py-3 font-medium text-white transition-colors hover:text-primary-50"
                    >
                      Home
                    </Link>

                    <div className="py-2">
                      <div className="mb-3 font-semibold text-gray-900">
                        Services
                      </div>
                      <div className="space-y-1 pl-4">
                        {services.map(service => (
                          <Link
                            key={service.name}
                            href={service.href}
                            className="flex items-center space-x-3 py-2 text-gray-600 transition-colors hover:text-primary-50"
                          >
                            <service.icon className="h-4 w-4" />
                            <span className="text-sm">{service.name}</span>
                          </Link>
                        ))}
                      </div>
                    </div>

                    <Link
                      href="/platform"
                      className="block py-3 font-medium text-white transition-colors hover:text-primary-50"
                    >
                      Platform
                    </Link>

                    <Link
                      href="/about"
                      className="block py-3 font-medium text-white transition-colors hover:text-primary-50"
                    >
                      About
                    </Link>

                    <Link
                      href="/contact"
                      className="block py-3 font-medium text-white transition-colors hover:text-primary-50"
                    >
                      Contact
                    </Link>
                  </div>

                  {/* CTA Buttons */}
                  <div className="space-y-3 border-t pt-4">
                    <Button
                      variant="outline"
                      className="w-full border-gray-300 text-white hover:border-primary-600 hover:text-primary-50"
                    >
                      Track Shipment
                    </Button>
                    <Link href="/register">
                      <Button className="w-full bg-primary-600 font-semibold text-white hover:bg-primary-700">
                        Get Started
                      </Button>
                    </Link>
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
