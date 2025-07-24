import Link from "next/link";
import Image from "next/image";
import {
  Mail,
  Phone,
  MapPin,
  ArrowRight,
  Linkedin,
  Twitter,
  Package,
  Warehouse,
  Truck,
  Navigation,
  ExternalLink
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function Footer() {
  const services = [
    { name: "Container Shipping", href: "/services/container" },
    { name: "Warehousing Solutions", href: "/services/warehouse" },
    { name: "Freight Transport", href: "/services/freight" },
    { name: "Route Optimization", href: "/services/routes" },
    { name: "Supply Chain Management", href: "/services/supply-chain" },
    { name: "Customs Clearance", href: "/services/customs" }
  ];

  const company = [
    { name: "About Us", href: "/about" },
    { name: "Our Platform", href: "/platform" },
    { name: "Leadership Team", href: "/team" },
    { name: "Careers", href: "/careers" },
    { name: "News & Insights", href: "/news" },
    { name: "Contact Us", href: "/contact" }
  ];

  const support = [
    { name: "Help Center", href: "/help" },
    { name: "Track Shipment", href: "/track" },
    { name: "Customer Portal", href: "/portal" },
    { name: "Documentation", href: "/docs" },
    { name: "API Reference", href: "/api" },
    { name: "System Status", href: "/status" }
  ];

  const locations = [
    "Nairobi, Kenya",
    "Dar es Salaam, Tanzania",
    "Kampala, Uganda",
    "Kigali, Rwanda",
    "Addis Ababa, Ethiopia"
  ];

  return (
      <footer className="bg-white border-t border-gray-200">
        {/* Newsletter Section */}
        <div className="bg-gradient-primary-light border-b border-gray-200">
          <div className="container mx-auto px-4 py-12">
            <div className="max-w-4xl mx-auto text-center">
              <h3 className="text-2xl font-bold text-gray-900 mb-4">
                Stay updated with Ubuntu Logistics
              </h3>
              <p className="text-gray-600 mb-8 max-w-2xl mx-auto">
                Get the latest insights on African logistics, supply chain optimization,
                and industry trends delivered to your inbox.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto">
                <Input
                    type="email"
                    placeholder="Enter your email address"
                    className="flex-1 bg-white border-gray-300 focus:border-primary-500 focus:ring-primary-500"
                />
                <Button className="bg-primary-600 hover:bg-primary-700 text-white font-semibold px-8 whitespace-nowrap">
                  Subscribe
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Main Footer Content */}
        <div className="container mx-auto px-4 py-16">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
            {/* Company Info */}
            <div className="lg:col-span-2 space-y-6">
              <div className="flex items-center space-x-3">
                <Image
                    src="/LogoU.png"
                    alt="Ubuntu Logistics"
                    width={40}
                    height={40}
                />
                <div className="text-xl font-bold text-gray-900">
                  Ubuntu<span className="text-primary-600">Logistics</span>
                </div>
              </div>

              <p className="text-gray-600 leading-relaxed max-w-md">
                Your trusted digital freight and supply chain partner across Africa.
                Part of Indo-Trans Logistics Corporation, delivering excellence
                through technology and local expertise.
              </p>

              {/* Contact Information */}
              <div className="space-y-3">
                <div className="flex items-center space-x-3 text-sm">
                  <div className="bg-primary-100 p-2 rounded-lg">
                    <Phone className="h-4 w-4 text-primary-600" />
                  </div>
                  <div>
                    <div className="text-gray-500">24/7 Support</div>
                    <div className="font-semibold text-gray-900">+254 700 123 456</div>
                  </div>
                </div>

                <div className="flex items-center space-x-3 text-sm">
                  <div className="bg-primary-100 p-2 rounded-lg">
                    <Mail className="h-4 w-4 text-primary-600" />
                  </div>
                  <div>
                    <div className="text-gray-500">Email Us</div>
                    <div className="font-semibold text-gray-900">info@ubuntulogistics.com</div>
                  </div>
                </div>

                <div className="flex items-center space-x-3 text-sm">
                  <div className="bg-primary-100 p-2 rounded-lg">
                    <MapPin className="h-4 w-4 text-primary-600" />
                  </div>
                  <div>
                    <div className="text-gray-500">Headquarters</div>
                    <div className="font-semibold text-gray-900">Nairobi, Kenya</div>
                  </div>
                </div>
              </div>

              {/* Social Media */}
              <div className="space-y-3">
                <div className="text-sm font-semibold text-gray-900">Follow Us</div>
                <div className="flex space-x-3">
                  <Link
                      href="#"
                      className="bg-gray-100 hover:bg-primary-100 p-2 rounded-lg transition-colors duration-300 group"
                      aria-label="LinkedIn"
                  >
                    <Linkedin className="h-5 w-5 text-gray-600 group-hover:text-primary-600" />
                  </Link>
                  <Link
                      href="#"
                      className="bg-gray-100 hover:bg-primary-100 p-2 rounded-lg transition-colors duration-300 group"
                      aria-label="Twitter"
                  >
                    <Twitter className="h-5 w-5 text-gray-600 group-hover:text-primary-600" />
                  </Link>
                </div>
              </div>
            </div>

            {/* Services */}
            <div className="space-y-4">
              <h4 className="text-sm font-semibold text-gray-900 uppercase tracking-wide">
                Services
              </h4>
              <ul className="space-y-3">
                {services.map((service) => (
                    <li key={service.name}>
                      <Link
                          href={service.href}
                          className="text-sm text-gray-600 hover:text-primary-600 transition-colors duration-200 flex items-center group"
                      >
                        <span>{service.name}</span>
                        <ArrowRight className="h-3 w-3 ml-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200" />
                      </Link>
                    </li>
                ))}
              </ul>
            </div>

            {/* Company */}
            <div className="space-y-4">
              <h4 className="text-sm font-semibold text-gray-900 uppercase tracking-wide">
                Company
              </h4>
              <ul className="space-y-3">
                {company.map((item) => (
                    <li key={item.name}>
                      <Link
                          href={item.href}
                          className="text-sm text-gray-600 hover:text-primary-600 transition-colors duration-200 flex items-center group"
                      >
                        <span>{item.name}</span>
                        <ArrowRight className="h-3 w-3 ml-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200" />
                      </Link>
                    </li>
                ))}
              </ul>
            </div>

            {/* Support */}
            <div className="space-y-4">
              <h4 className="text-sm font-semibold text-gray-900 uppercase tracking-wide">
                Support
              </h4>
              <ul className="space-y-3">
                {support.map((item) => (
                    <li key={item.name}>
                      <Link
                          href={item.href}
                          className="text-sm text-gray-600 hover:text-primary-600 transition-colors duration-200 flex items-center group"
                      >
                        <span>{item.name}</span>
                        {item.name === "System Status" && (
                            <ExternalLink className="h-3 w-3 ml-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200" />
                        )}
                        {item.name !== "System Status" && (
                            <ArrowRight className="h-3 w-3 ml-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200" />
                        )}
                      </Link>
                    </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Service Locations */}
          <div className="border-t border-gray-200 mt-12 pt-8">
            <div className="text-center">
              <h4 className="text-sm font-semibold text-gray-900 uppercase tracking-wide mb-4">
                Service Locations
              </h4>
              <div className="flex flex-wrap justify-center gap-6 text-sm text-gray-600">
                {locations.map((location, index) => (
                    <div key={location} className="flex items-center">
                      <span>{location}</span>
                      {index < locations.length - 1 && (
                          <div className="w-1 h-1 bg-gray-400 rounded-full ml-6"></div>
                      )}
                    </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-gray-200 bg-gray-50">
          <div className="container mx-auto px-4 py-6">
            <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
              <div className="text-sm text-gray-600">
                © {new Date().getFullYear()} Ubuntu Logistics. All rights reserved. | Part of Indo-Trans Logistics Corporation
              </div>
              <div className="flex flex-wrap justify-center gap-6 text-sm">
                <Link href="/privacy" className="text-gray-600 hover:text-primary-600 transition-colors">
                  Privacy Policy
                </Link>
                <Link href="/terms" className="text-gray-600 hover:text-primary-600 transition-colors">
                  Terms of Service
                </Link>
                <Link href="/cookies" className="text-gray-600 hover:text-primary-600 transition-colors">
                  Cookie Policy
                </Link>
                <Link href="/security" className="text-gray-600 hover:text-primary-600 transition-colors">
                  Security
                </Link>
              </div>
            </div>
          </div>
        </div>
      </footer>
  );
}