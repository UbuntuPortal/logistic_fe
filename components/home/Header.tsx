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
import Logo from "@/components/shared/Logo";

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

  return (
    <header
      className={cn(
        "sticky top-0 z-50 w-full bg-primary-900 transition-all duration-300",
        scrolled ? "bg-primary-800 shadow-lg backdrop-blur-sm" : "shadow-sm"
      )}
    >
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          <Logo />

          {/* Desktop Navigation */}
          <nav className="hidden items-center space-x-8 lg:flex">
            <Link
              href="/"
              className="text-sm font-medium text-white transition-colors duration-200 hover:text-primary-50"
            >
              Home
            </Link>

            <Link
              href="https://ubuntuafrica.tech"
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm font-medium text-white transition-colors duration-200 hover:text-primary-50"
            >
              About Us
            </Link>

            <Link
              href="/contacts"
              className="text-sm font-medium text-white transition-colors duration-200 hover:text-primary-50"
            >
              Contact
            </Link>
          </nav>

          {/* Desktop Actions */}
          <div className="hidden items-center space-x-4 lg:flex">
            {/* Track Shipment */}
            <Link href="/login">
              <Button
                variant="ghost"
                className="border text-sm font-medium text-white hover:bg-primary-50 hover:text-primary-700"
              >
                Login
              </Button>
            </Link>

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
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-9 w-9 bg-white"
                >
                  <Menu className="h-7 w-7" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-80 bg-white p-0">
                <SheetHeader className="border-b p-6">
                  <div className="flex items-center space-x-3">
                    <Image
                      src="/portexperience.png"
                      alt="Ubuntu Logistics"
                      height={32}
                      width={32}
                    />
                    <SheetTitle className="text-left text-lg font-bold">
                      Ubuntu<span className="text-primary">Logistics</span>
                    </SheetTitle>
                  </div>
                </SheetHeader>

                <div className="space-y-6 p-6">
                  {/* Navigation Links */}
                  <div className="space-y-1">
                    <Link
                      href="/"
                      className="block py-3 font-medium text-primary transition-colors"
                    >
                      Home
                    </Link>

                    <Link
                      href="https://ubuntuafrica.tech"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block py-3 font-medium text-primary transition-colors"
                    >
                      About Us
                    </Link>

                    <Link
                      href="/contacts"
                      className="block py-3 font-medium text-primary transition-colors"
                    >
                      Contact
                    </Link>
                  </div>

                  {/* CTA Buttons */}
                  <div className="space-y-4 border-t pt-4">
                    {/* <Button
                      variant="outline"
                      className="w-full border-gray-300 text-white hover:border-primary-600 hover:text-primary-50"
                    >
                      Track Shipment
                    </Button> */}
                    <Link href="/login">
                      <Button className="mb-3 w-full bg-primary-600 font-semibold text-white hover:bg-primary-700">
                        Login
                      </Button>
                    </Link>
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
