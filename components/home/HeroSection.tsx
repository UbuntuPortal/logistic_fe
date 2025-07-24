"use client";

import {ArrowRight, ChevronDown} from "lucide-react";
import {Button} from "@/components/ui/button";
import Image from "next/image";

export default function HeroSection() {
  const scrollToNext = () => {
    window.scrollTo({
      top: window.innerHeight,
      behavior: "smooth"
    });
  };

  return (
      <section className="relative min-h-screen bg-gradient-to-br from-slate-50 to-white overflow-hidden">
        {/* Background Elements */}
        <div className="absolute inset-0">
          <div className="absolute top-20 right-20 w-96 h-96 bg-primary-500/5 rounded-full blur-3xl"></div>
          <div className="absolute bottom-20 left-20 w-80 h-80 bg-primary-700/5 rounded-full blur-3xl"></div>
        </div>

        <div className="relative z-10 container mx-auto px-4 pt-32 pb-20">
          <div className="grid lg:grid-cols-2 gap-16 items-center min-h-[70vh]">
            {/* Content Side */}
            <div className="space-y-8 max-w-2xl">
              {/* Badge */}
              <div className="inline-flex items-center gap-2 bg-white border border-primary-200 rounded-full px-4 py-2 text-sm font-medium text-primary-700">
                <div className="w-2 h-2 bg-primary-500 rounded-full animate-pulse"></div>
                Award-winning logistics services
              </div>

              {/* Main Heading */}
              <div className="space-y-4">
                <h1 className="text-5xl lg:text-6xl font-bold text-gray-900 leading-tight">
                  Your trusted{" "}
                  <span className="text-gradient-primary">
                  African logistics
                </span>{" "}
                  partner
                </h1>

                <p className="text-xl text-gray-600 leading-relaxed max-w-lg">
                  Global experts in container shipping, warehousing and supply chain management,
                  backed by our proven technology and African market expertise.
                </p>
              </div>

              {/* CTA Buttons */}
              <div className="flex flex-col sm:flex-row gap-4">
                <Button
                    size="lg"
                    className="bg-gradient-primary hover:bg-primary-700 text-white px-8 py-4 text-lg font-semibold rounded-full shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300"
                >
                  Explore Our Services
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>

                <Button
                    variant="outline"
                    size="lg"
                    className="border-2 border-gray-300 text-gray-700 hover:border-primary-600 hover:text-primary-600 px-8 py-4 text-lg font-semibold rounded-full transition-all duration-300"
                >
                  Get Quote
                </Button>
              </div>

              {/* Trust Indicators */}
              <div className="flex items-center gap-8 pt-8 border-t border-gray-200">
                <div className="text-center">
                  <div className="text-2xl font-bold text-gray-900">500+</div>
                  <div className="text-sm text-gray-600">Containers Shipped</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-gray-900">15+</div>
                  <div className="text-sm text-gray-600">Countries Served</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-gray-900">99.9%</div>
                  <div className="text-sm text-gray-600">On-Time Delivery</div>
                </div>
              </div>
            </div>

            {/* Image Side */}
            <div className="relative">
              <div className="relative rounded-3xl overflow-hidden shadow-2xl">
                <Image
                    src="/Banner.png"
                    alt="Ubuntu Logistics Operations"
                    width={600}
                    height={400}
                    className="w-full h-auto object-cover"
                    priority
                />

                {/* Overlay Card */}
                <div className="absolute bottom-6 left-6 right-6 bg-white/95 backdrop-blur-sm p-6 rounded-2xl shadow-xl">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-sm text-gray-600 mb-1">Next Shipment</div>
                      <div className="font-semibold text-gray-900">Nairobi → Dar es Salaam</div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm text-gray-600 mb-1">Status</div>
                      <div className="inline-flex items-center gap-2 text-green-600 font-semibold">
                        <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                        On Track
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Scroll Indicator */}
          <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 flex flex-col items-center space-y-2 animate-bounce">
            <span className="text-gray-500 text-sm font-medium">Scroll to find out more</span>
            <Button
                variant="ghost"
                size="icon"
                onClick={scrollToNext}
                className="text-gray-500 hover:text-primary-600 hover:bg-primary-50 rounded-full"
            >
              <ChevronDown className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </section>
  );
}