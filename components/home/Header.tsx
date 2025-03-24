"use client";

import { useState } from "react";
import Link from "next/link";
import { Search, MapPin, Globe, Menu, X, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import Image from "next/image";

export default function Header() {
  const [isOpen, setIsOpen] = useState(false);
  const [isSearchFocused, setIsSearchFocused] = useState(false);

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-[#A5C4D4] shadow-sm">
      <div className="container flex h-16 items-center px-4">
        {/* Logo - Always visible */}
        <Link
          href="/"
          className="flex items-center space-x-2"
          onClick={() => setIsOpen(false)}
        >
          <Image
            src="/logo_complete.png"
            alt="Logo"
            height={100}
            width={150}
            priority
          />
        </Link>

        {/* Search bar - Collapsible on mobile */}
        <div
          className={cn(
            "absolute left-0 right-0 top-full px-4 py-3 bg-[#A5C4D4] border-b md:relative md:top-0 md:flex-1 md:px-4 md:py-0 md:border-0 transition-all duration-200 ease-in-out",
            isSearchFocused ? "flex" : "hidden md:flex"
          )}
        >
          <div className="relative w-full max-w-2xl mx-auto">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground pointer-events-none" />
            <Input
              type="search"
              placeholder="Search ........"
              className="w-full pl-9 bg-white pr-4"
              onFocus={() => setIsSearchFocused(true)}
              onBlur={() => setIsSearchFocused(false)}
            />
          </div>
        </div>

        {/* Mobile search trigger */}
        <Button
          variant="ghost"
          size="icon"
          className="md:hidden ml-auto mr-2"
          onClick={() => setIsSearchFocused(!isSearchFocused)}
        >
          <Search className="h-5 w-5" />
          <span className="sr-only">Search</span>
        </Button>

        {/* Desktop navigation */}
        <div className="hidden md:flex items-center space-x-4 ml-4">
          <div className="flex items-center space-x-2 text-foreground hover:text-muted-foreground transition-colors">
            <MapPin className="h-4 w-4" />
            <span className="text-sm font-medium">To Morocco</span>
          </div>

          <div className="flex items-center space-x-2">
            <Button variant="ghost" className="text-sm">
              Login
            </Button>
            <Button className="text-sm bg-[#694A4A] hover:bg-[#594040]">
              Sign Up
            </Button>
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="text-muted-foreground"
              >
                <Globe className="h-5 w-5" />
                <ChevronDown className="h-3 w-3 ml-1" />
                <span className="sr-only">Select language</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem>English</DropdownMenuItem>
              <DropdownMenuItem>Français</DropdownMenuItem>
              <DropdownMenuItem>العربية</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Mobile menu button */}
        <Button
          variant="ghost"
          size="icon"
          className="md:hidden"
          onClick={() => setIsOpen(!isOpen)}
        >
          {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          <span className="sr-only">Toggle menu</span>
        </Button>

        {/* Mobile menu */}
        <div
          className={cn(
            "absolute left-0 right-0 top-full bg-[#E6EEF3] border-b md:hidden transition-all duration-200 ease-in-out",
            isOpen ? "block" : "hidden"
          )}
        >
          <div className="container py-4 space-y-4">
            <div className="flex items-center space-x-2 text-muted-foreground">
              <MapPin className="h-4 w-4" />
              <span className="text-sm font-medium">To Morocco</span>
            </div>

            <div className="grid gap-2">
              <Button variant="ghost" className="w-full justify-start text-sm">
                Login
              </Button>
              <Button className="w-full justify-start text-sm bg-[#694A4A] hover:bg-[#594040]">
                Sign Up
              </Button>
            </div>

            <div className="pt-4 border-t">
              <div className="text-sm font-medium mb-2">Select Language</div>
              <div className="grid gap-1">
                <Button
                  variant="ghost"
                  className="w-full justify-start text-sm"
                >
                  English
                </Button>
                <Button
                  variant="ghost"
                  className="w-full justify-start text-sm"
                >
                  Français
                </Button>
                <Button
                  variant="ghost"
                  className="w-full justify-start text-sm"
                >
                  العربية
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
