import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  ExternalLink,
  Linkedin,
  Mail,
  MapPin,
  Phone,
  Twitter,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PATH_COMING_SOON } from "@/constants/routes";

export default function Footer() {
  const services = [
    { name: "Container Shipping", href: "https://ubuntuafrica.tech" },
    { name: "Ocean Freight", href: "/" },
    { name: "Full Container Load (FCL)", href: "/" },
    {
      name: "Less Than Container Load (LCL)",
      href: "/",
    },
    { name: "Shared Container Load (SCL)", href: "/" },
    { name: "Air Freight", href: "/" },
  ];

  const company = [
    { name: "About Us", href: "https://ubuntuafrica.tech" },
    // { name: "Our Platform", href: PATH_COMING_SOON },
    // { name: "Leadership Team", href: PATH_COMING_SOON },
    // { name: "Careers", href: PATH_COMING_SOON },
    // { name: "News & Insights", href: PATH_COMING_SOON },
    { name: "Contact Us", href: "/contacts" },
    { name: "Privacy Policy", href: "/privacy-policy" },
    { name: "Terms of Service", href: "/term-of-service" },
  ];

  const support = [
    { name: "Help Center", href: "https://ubuntuafrica.tech" },

    // { name: "Track Shipment", href: PATH_COMING_SOON },
    // { name: "Customer Portal", href: PATH_COMING_SOON },
    // { name: "Documentation", href: PATH_COMING_SOON },
    // { name: "API Reference", href: PATH_COMING_SOON },
    // { name: "System Status", href: PATH_COMING_SOON },
  ];

  const locations = [
    "Kigali, Rwanda",
    "Nairobi, Kenya",
    "Accra, Ghana",
    "Tema, Ghana",
    "Tangiers, Morocco",
    "Cape Town, South Africa",
    "Lagos, Nigeria",
    "Cairo, Egypt",
    "Istanbul, Turkey",
    "Dubai, United Arab Emirates",
  ];

  return (
    <footer className="border-t border-gray-200 bg-primary-800">
      {/* Newsletter Section */}
      <div className="bg-gradient-primary-light border-b border-gray-200">
        <div className="container mx-auto px-4 py-12">
          <div className="mx-auto max-w-4xl text-center">
            <h3 className="mb-4 text-2xl font-bold text-black">
              Stay updated with Ubuntu Logistics
            </h3>
            <p className="mx-auto mb-8 max-w-2xl text-black">
              Get the latest insights on African logistics, supply chain
              optimization, and industry trends delivered to your inbox.
            </p>
            <div className="mx-auto flex max-w-md flex-col gap-4 sm:flex-row">
              <Input
                type="email"
                placeholder="Enter your email address"
                className="flex-1 border-gray-300 bg-white focus:border-primary-500 focus:ring-primary-500"
              />
              <Button className="whitespace-nowrap bg-primary-600 px-8 font-semibold text-white hover:bg-primary-700">
                Subscribe
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Content */}
      <div className="container mx-auto px-4 py-16">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-5">
          {/* Company Info */}
          <div className="space-y-6 lg:col-span-2">
            <div className="flex items-center space-x-3">
              <Image
                src="/whiteportexperience.png"
                alt="Ubuntu Logistics"
                width={40}
                height={40}
              />
              <div className="text-xl font-bold text-white">
                Ubuntu<span className="text-primary-50">Logistics</span>
              </div>
            </div>

            <p className="max-w-md leading-relaxed text-white">
              Your trusted digital freight and supply chain partner across
              Africa. Part of Ubuntu Africa Group, delivering excellence through
              technology and local expertise.
            </p>

            {/* Contact Information */}
            <div className="space-y-3">
              <div className="flex items-center space-x-3 text-sm">
                <div className="rounded-lg bg-primary-100 p-2">
                  <Phone className="h-4 w-4 text-primary-600" />
                </div>
                <div>
                  <div className="text-gray-50">24/7 Support</div>
                  <div className="font-semibold text-white">
                    +250 791 834 736
                  </div>
                </div>
              </div>

              <div className="flex items-center space-x-3 text-sm">
                <div className="rounded-lg bg-primary-100 p-2">
                  <Mail className="h-4 w-4 text-primary-600" />
                </div>
                <div>
                  <div className="text-gray-50">Email Us</div>
                  <div className="font-semibold text-white">
                    info@ubuntuport.com
                  </div>
                </div>
              </div>

              <div className="flex items-center space-x-3 text-sm">
                <div className="rounded-lg bg-primary-100 p-2">
                  <MapPin className="h-4 w-4 text-primary-600" />
                </div>
                <div>
                  <div className="text-gray-50">Headquarters</div>
                  <div className="font-semibold text-white">Kigali, Rwanda</div>
                </div>
              </div>
            </div>

            {/* Social Media */}
            <div className="space-y-3">
              <div className="text-sm font-semibold text-white">Follow Us</div>
              <div className="flex space-x-3">
                <Link
                  href="#"
                  className="group rounded-lg bg-gray-100 p-2 transition-colors duration-300 hover:bg-primary-100"
                  aria-label="LinkedIn"
                >
                  <Linkedin className="h-5 w-5 text-primary group-hover:text-primary-600" />
                </Link>
                <Link
                  href="#"
                  className="group rounded-lg bg-gray-100 p-2 transition-colors duration-300 hover:bg-primary-100"
                  aria-label="Twitter"
                >
                  <Twitter className="h-5 w-5 text-primary group-hover:text-primary-600" />
                </Link>
              </div>
            </div>
          </div>

          {/* Services */}
          <div className="space-y-4">
            <h4 className="text-sm font-semibold uppercase tracking-wide text-white">
              Services
            </h4>
            <ul className="space-y-3">
              {services.map(service => (
                <li key={service.name}>
                  <Link
                    href={service.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center text-sm text-white transition-colors duration-200 hover:text-white"
                  >
                    <span>{service.name}</span>
                    <ArrowRight className="ml-2 h-3 w-3 opacity-0 transition-opacity duration-200 group-hover:opacity-100" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company */}
          <div className="space-y-4">
            <h4 className="text-sm font-semibold uppercase tracking-wide text-white">
              Company
            </h4>
            <ul className="space-y-3">
              {company.map(item => (
                <li key={item.name}>
                  <Link
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center text-sm text-white transition-colors duration-200 hover:text-white"
                  >
                    <span>{item.name}</span>
                    <ArrowRight className="ml-2 h-3 w-3 opacity-0 transition-opacity duration-200 group-hover:opacity-100" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Support */}
          <div className="space-y-4">
            <h4 className="text-sm font-semibold uppercase tracking-wide text-white">
              Support
            </h4>
            <ul className="space-y-3">
              {support.map(item => (
                <li key={item.name}>
                  <Link
                    href={item.href}
                    className="group flex items-center text-sm text-white transition-colors duration-200 hover:text-white"
                  >
                    <span>{item.name}</span>
                    {item.name === "System Status" && (
                      <ExternalLink className="ml-2 h-3 w-3 opacity-0 transition-opacity duration-200 group-hover:opacity-100" />
                    )}
                    {item.name !== "System Status" && (
                      <ArrowRight className="ml-2 h-3 w-3 opacity-0 transition-opacity duration-200 group-hover:opacity-100" />
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Service Locations */}
        <div className="mt-12 border-t border-gray-200 pt-8">
          <div className="text-center">
            <h4 className="mb-4 text-sm font-semibold uppercase tracking-wide text-white">
              Service Locations
            </h4>
            <div className="flex flex-wrap justify-center gap-6 text-sm text-white">
              {locations.map((location, index) => (
                <div key={location} className="flex items-center">
                  <span>{location}</span>
                  {index < locations.length - 1 && (
                    <div className="ml-6 h-1 w-1 rounded-full bg-gray-400"></div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-gray-200 bg-gray-50 bg-primary-800">
        <div className="container mx-auto px-4 py-6">
          <div className="flex flex-col items-center justify-between space-y-4 md:flex-row md:space-y-0">
            <div className="text-sm text-white">
              © {new Date().getFullYear()} Ubuntu Logistics. All rights
              reserved. | Part of Ubuntu Africa Group
            </div>
            <div className="flex flex-wrap justify-center gap-6 text-sm">
              <Link
                href="/privacy-policy"
                className="text-white transition-colors hover:text-primary-600"
              >
                Privacy Policy
              </Link>
              <Link
                href="/terms-of-service"
                className="text-white transition-colors hover:text-primary-600"
              >
                Terms of Service
              </Link>
              <Link
                href={PATH_COMING_SOON}
                className="text-white transition-colors hover:text-primary-600"
              >
                Cookie Policy
              </Link>
              <Link
                href={PATH_COMING_SOON}
                className="text-white transition-colors hover:text-primary-600"
              >
                Security
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
