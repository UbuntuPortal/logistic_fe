import React, { useEffect, useState } from "react";
import Link from "next/link";
import { MenuIcon } from "lucide-react";
import LogoutButton from "@/components/Dashboard/Buttons/LogoutButton";
import { BellIcon, SearchIcon, XIcon } from "lucide-react";
import Image from "next/image";

interface HeaderProps {
  toggleSidebar: () => void;
}

function Header({ toggleSidebar }: HeaderProps) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 0);
    };

    window.addEventListener("scroll", handleScroll);
    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (!target.closest(".dropdown-container") && dropdownOpen) {
        setDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [dropdownOpen]);

  return (
    <header
      className={`fixed top-0 left-0 min-w-[90%] px-4 py-4 flex items-center justify-between bg-transparent ${
        isScrolled ? "shadow-md" : ""
      } transition-shadow duration-300 z-20`}
    >
      <div className="flex items-center space-x-4">
        <button onClick={toggleSidebar} className="p-2 text-gray-600 md:hidden">
          <MenuIcon className="h-6 w-6" />
        </button>

        <div className="w-24 sm:w-32">
          <Link href="/supplier/dashboard">
            <Image
              src="/Logo_complete.png"
              alt="Ubuntu Portal"
              width={240}
              height={180}
            />
          </Link>
        </div>
      </div>

      <div
        className={`${
          searchOpen ? "flex" : "hidden sm:flex"
        } flex-grow mx-4 max-w-[200px] sm:max-w-[300px] md:max-w-[500px] xl:max-w-[700px]`}
      >
        <div className="relative flex items-center w-full">
          <button
            onClick={() => setSearchOpen(false)}
            className="absolute left-3 sm:hidden"
          >
            <XIcon className="h-5 w-5 text-gray-500" />
          </button>
          <input
            type="text"
            placeholder="Search Here..."
            className="w-full py-2 pl-4 pr-10 border border-gray-300 rounded-lg focus:outline-none focus:ring focus:border-blue-500"
          />
          <button className="absolute right-3">
            <SearchIcon className="h-5 w-5 text-gray-500" />
          </button>
        </div>
      </div>

      {!searchOpen && (
        <button
          onClick={() => setSearchOpen(true)}
          className="sm:hidden text-gray-600"
        >
          <SearchIcon className="h-6 w-6" />
        </button>
      )}

      <div className="flex items-center space-x-2 sm:space-x-4 dropdown-container relative">
        <button className="relative text-gray-600 hover:text-gray-800">
          <BellIcon className="h-6 w-6" />
          <span className="absolute top-0 right-0 inline-flex items-center justify-center h-2 w-2 p-2 bg-red-500 text-white text-xs font-bold rounded-full">
            3
          </span>
        </button>

        <div className="relative">
          <button
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className="relative focus:outline-none"
          >
            <Image
              src="https://www.gravatar.com/avatar/2c7d99fe281ecd3bcd65ab915bac6dd5?s=250"
              alt="User Profile"
              width={50}
              height={50}
              className="h-8 w-8 rounded-full object-cover"
            />
          </button>
          {dropdownOpen && (
            <div className="absolute right-0 mt-2 w-40 bg-white rounded-md shadow-lg ring-1 px-2 py-4 ring-black ring-opacity-5">
              <Link
                href="/profile"
                className="block px-4 py-2 text-gray-700 hover:bg-gray-100"
              >
                Profile
              </Link>
              <Link
                href="/settings"
                className="block px-4 py-2 text-gray-700 hover:bg-gray-100"
              >
                Settings
              </Link>
              <div className="block px-4 py-2">
                <LogoutButton />
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export default Header;
