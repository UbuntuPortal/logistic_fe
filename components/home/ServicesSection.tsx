import Image from "next/image";
import Link from "next/link";
import { services } from "@/constants/constants";
import { ArrowRight, Truck } from "lucide-react";

export default function ServicesSection() {
  return (
      <section className="py-20 bg-gradient-to-b from-gray-50 to-white">
        <div className="max-w-7xl mx-auto px-4">
          {/* Section Header */}
          <div className="text-center mb-16">
            <div className="flex justify-center mb-6">
              <div className="bg-gradient-to-br from-orange-100 to-red-100 p-4 rounded-2xl">
                <Image
                    src="/LogoU.png"
                    alt="Ubuntu Logistics Logo"
                    width={60}
                    height={60}
                    className="object-contain"
                />
              </div>
            </div>

            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
              Our{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-red-600">
              Logistics Services
            </span>
            </h2>

            <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
              The first modern logistics hub for East Africa's operations,
              designed to run a superior service network across the continent.
            </p>

            <div className="w-20 h-1 bg-gradient-to-r from-orange-500 to-red-600 rounded-full mx-auto mt-6" />
          </div>

          {/* Services Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {services.map((service, index) => (
                <Link
                    key={index}
                    href={service.href}
                    className="group relative overflow-hidden rounded-3xl aspect-square bg-white shadow-lg hover:shadow-2xl transform hover:-translate-y-2 transition-all duration-500"
                >
                  {/* Background Image */}
                  <div className="absolute inset-0">
                    <Image
                        src={service.image}
                        alt={service.title}
                        fill
                        className="object-cover transition-transform duration-700 group-hover:scale-110"
                    />

                    {/* Gradient Overlays */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />
                    <div className="absolute inset-0 bg-gradient-to-r from-orange-500/20 to-red-600/20 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  </div>

                  {/* Content */}
                  <div className="relative h-full flex flex-col justify-end p-8">
                    {/* Service Icon */}
                    <div className="absolute top-8 right-8 bg-white/20 backdrop-blur-sm p-3 rounded-2xl transform group-hover:scale-110 transition-transform duration-300">
                      <Truck className="h-6 w-6 text-white" />
                    </div>

                    {/* Service Title */}
                    <div className="bg-gradient-to-r from-orange-500 to-red-600 p-6 rounded-2xl transform group-hover:scale-105 transition-transform duration-300">
                      <h3 className="text-white text-xl font-bold text-center mb-2">
                        {service.title}
                      </h3>

                      {/* Learn More Link */}
                      <div className="flex items-center justify-center text-white/80 group-hover:text-white transition-colors duration-300">
                        <span className="text-sm font-medium mr-2">Learn More</span>
                        <ArrowRight className="h-4 w-4 transform group-hover:translate-x-1 transition-transform duration-300" />
                      </div>
                    </div>
                  </div>

                  {/* Hover Border Effect */}
                  <div className="absolute inset-0 rounded-3xl border-2 border-transparent group-hover:border-white/30 transition-colors duration-500" />
                </Link>
            ))}
          </div>

          {/* Bottom CTA */}
          <div className="text-center mt-16">
            <p className="text-gray-600 mb-6">
              Need a custom logistics solution? We're here to help.
            </p>
            <Link
                href="/contact"
                className="inline-flex items-center bg-gradient-to-r from-orange-500 to-red-600 hover:from-orange-600 hover:to-red-700 text-white px-8 py-4 rounded-full font-semibold shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300"
            >
              Get Custom Quote
              <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
          </div>
        </div>
      </section>
  );
}