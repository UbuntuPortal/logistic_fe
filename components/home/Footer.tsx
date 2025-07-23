import Link from "next/link";
import Image from "next/image";
import {
  Mail,
  Phone,
  MapPin,
  Send,
  ArrowRight,
  Facebook,
  Twitter,
  Linkedin,
  Instagram,
  Truck,
  Package,
  Warehouse,
  Navigation,
  Clock,
  Shield,
  Award,
  Globe
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function Footer() {
  const services = [
    { name: "Container Shipping", icon: Package, href: "/services/container" },
    { name: "Warehousing Solutions", icon: Warehouse, href: "/services/warehouse" },
    { name: "Freight Transport", icon: Truck, href: "/services/freight" },
    { name: "Route Optimization", icon: Navigation, href: "/services/routes" },
    { name: "Supply Chain Management", href: "/services/supply-chain" },
    { name: "Customs Clearance", href: "/services/customs" }
  ];

  const quickLinks = [
    { name: "About Ubuntu Logistics", href: "/about" },
    { name: "Track Your Shipment", href: "/track" },
    { name: "Request Quote", href: "/quote" },
    { name: "Customer Support", href: "/support" },
    { name: "Careers", href: "/careers" },
    { name: "News & Updates", href: "/news" },
    { name: "Contact Us", href: "/contact" }
  ];

  const locations = [
    "Nairobi, Kenya",
    "Dar es Salaam, Tanzania",
    "Kampala, Uganda",
    "Kigali, Rwanda",
    "Addis Ababa, Ethiopia",
    "Mombasa, Kenya"
  ];

  const certifications = [
    { name: "ISO 9001:2015", icon: Award },
    { name: "24/7 Security", icon: Shield },
    { name: "On-Time Delivery", icon: Clock },
    { name: "Global Network", icon: Globe }
  ];

  return (
      <footer className="bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 text-white">
        {/* Main Footer Content */}
        <div className="container mx-auto px-4 py-16">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12">
            {/* Company Info */}
            <div className="lg:col-span-1 space-y-6">
              <div className="flex items-center space-x-3">
                <Image
                    src="/LogoU.png"
                    alt="Ubuntu Logistics"
                    width={50}
                    height={50}
                    className="bg-white rounded-lg p-2"
                />
                <div>
                  <div className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-red-500">
                    UBUNTU
                  </div>
                  <div className="text-sm text-gray-300 -mt-1">
                    LOGISTICS
                  </div>
                </div>
              </div>

              <p className="text-gray-300 leading-relaxed">
                Leading logistics solutions provider across Africa. Part of Indo-Trans
                Logistics Corporation, delivering excellence in integrated supply chain
                management.
              </p>

              {/* Contact Information */}
              <div className="space-y-3">
                <div className="flex items-center space-x-3">
                  <div className="bg-orange-600 p-2 rounded-lg">
                    <Phone className="h-4 w-4 text-white" />
                  </div>
                  <div>
                    <div className="text-sm text-gray-400">24/7 Support</div>
                    <div className="font-semibold">+254 700 123 456</div>
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  <div className="bg-orange-600 p-2 rounded-lg">
                    <Mail className="h-4 w-4 text-white" />
                  </div>
                  <div>
                    <div className="text-sm text-gray-400">Email Us</div>
                    <div className="font-semibold">info@ubuntulogistics.com</div>
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  <div className="bg-orange-600 p-2 rounded-lg">
                    <MapPin className="h-4 w-4 text-white" />
                  </div>
                  <div>
                    <div className="text-sm text-gray-400">Headquarters</div>
                    <div className="font-semibold">Nairobi, Kenya</div>
                  </div>
                </div>
              </div>

              {/* Social Media */}
              <div>
                <h4 className="font-semibold mb-3">Follow Us</h4>
                <div className="flex space-x-3">
                  {[
                    { icon: Facebook, href: "#", label: "Facebook" },
                    { icon: Twitter, href: "#", label: "Twitter" },
                    { icon: Linkedin, href: "#", label: "LinkedIn" },
                    { icon: Instagram, href: "#", label: "Instagram" }
                  ].map((social) => (
                      <Link
                          key={social.label}
                          href={social.href}
                          className="bg-gray-700 hover:bg-gradient-to-r hover:from-orange-500 hover:to-red-600 p-3 rounded-lg transition-all duration-300 transform hover:scale-110"
                          aria-label={social.label}
                      >
                        <social.icon className="h-5 w-5" />
                      </Link>
                  ))}
                </div>
              </div>
            </div>

            {/* Services */}
            <div className="space-y-6">
              <h3 className="text-xl font-bold text-white border-b border-orange-600 pb-2">
                Our Services
              </h3>
              <ul className="space-y-3">
                {services.map((service) => (
                    <li key={service.name}>
                      <Link
                          href={service.href}
                          className="flex items-center space-x-3 text-gray-300 hover:text-orange-400 transition-colors duration-200 group"
                      >
                        {service.icon && (
                            <service.icon className="h-4 w-4 text-orange-600 group-hover:scale-110 transition-transform duration-200" />
                        )}
                        <span className="group-hover:translate-x-1 transition-transform duration-200">
                      {service.name}
                    </span>
                      </Link>
                    </li>
                ))}
              </ul>
            </div>

            {/* Quick Links */}
            <div className="space-y-6">
              <h3 className="text-xl font-bold text-white border-b border-orange-600 pb-2">
                Quick Links
              </h3>
              <ul className="space-y-3">
                {quickLinks.map((link) => (
                    <li key={link.name}>
                      <Link
                          href={link.href}
                          className="text-gray-300 hover:text-orange-400 transition-colors duration-200 group flex items-center"
                      >
                    <span className="group-hover:translate-x-1 transition-transform duration-200">
                      {link.name}
                    </span>
                        <ArrowRight className="h-3 w-3 ml-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200" />
                      </Link>
                    </li>
                ))}
              </ul>
            </div>

            {/* Newsletter & Locations */}
            <div className="space-y-6">
              {/* Newsletter */}
              <div>
                <h3 className="text-xl font-bold text-white border-b border-orange-600 pb-2 mb-4">
                  Stay Updated
                </h3>
                <p className="text-gray-300 text-sm mb-4">
                  Get the latest updates on logistics trends and our services.
                </p>
                <div className="space-y-3">
                  <div className="flex gap-2">
                    <Input
                        type="email"
                        placeholder="Enter your email"
                        className="bg-gray-700 border-gray-600 text-white placeholder:text-gray-400 focus:border-orange-500 focus:ring-orange-500"
                    />
                    <Button
                        size="icon"
                        className="bg-gradient-to-r from-orange-500 to-red-600 hover:from-orange-600 hover:to-red-700 shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300"
                    >
                      <Send className="h-4 w-4" />
                    </Button>
                  </div>
                  <p className="text-xs text-gray-400">
                    We respect your privacy. Unsubscribe at any time.
                  </p>
                </div>
              </div>

              {/* Service Locations */}
              <div>
                <h4 className="font-semibold text-white mb-3">Service Locations</h4>
                <div className="grid grid-cols-1 gap-2">
                  {locations.slice(0, 4).map((location) => (
                      <div key={location} className="flex items-center space-x-2 text-sm text-gray-300">
                        <div className="w-2 h-2 bg-orange-600 rounded-full"></div>
                        <span>{location}</span>
                      </div>
                  ))}
                </div>
                <Link
                    href="/locations"
                    className="inline-flex items-center text-orange-400 hover:text-orange-300 text-sm mt-3 group"
                >
                  View All Locations
                  <ArrowRight className="h-3 w-3 ml-1 group-hover:translate-x-1 transition-transform duration-200" />
                </Link>
              </div>
            </div>
          </div>

          {/* Certifications */}
          <div className="border-t border-gray-700 mt-12 pt-8">
            <h4 className="text-center text-lg font-semibold text-white mb-6">
              Our Certifications & Standards
            </h4>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {certifications.map((cert) => (
                  <div key={cert.name} className="flex flex-col items-center text-center group">
                    <div className="bg-gradient-to-br from-orange-500 to-red-600 p-4 rounded-2xl mb-3 group-hover:scale-110 transition-transform duration-300">
                      <cert.icon className="h-8 w-8 text-white" />
                    </div>
                    <span className="text-sm text-gray-300 font-medium">{cert.name}</span>
                  </div>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-gray-700 bg-gray-900">
          <div className="container mx-auto px-4 py-6">
            <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
              <div className="text-sm text-gray-400">
                © {new Date().getFullYear()} Ubuntu Logistics. All rights reserved. | Part of Indo-Trans Logistics Corporation
              </div>
              <div className="flex space-x-6 text-sm">
                <Link href="/privacy" className="text-gray-400 hover:text-orange-400 transition-colors">
                  Privacy Policy
                </Link>
                <Link href="/terms" className="text-gray-400 hover:text-orange-400 transition-colors">
                  Terms of Service
                </Link>
                <Link href="/cookies" className="text-gray-400 hover:text-orange-400 transition-colors">
                  Cookie Policy
                </Link>
              </div>
            </div>
          </div>
        </div>
      </footer>
  );
}