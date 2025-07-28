"use client";

import { ArrowRight, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import Image from "next/image";

export default function HeroSection() {
  const scrollToNext = () => {
    window.scrollTo({
      top: window.innerHeight,
      behavior: "smooth"
    });
  };

  return (
      <section className="relative min-h-screen bg-gradient-to-br from-primary-900 to-primary-700 overflow-hidden text-white">
        {/* Background Elements */}
        <div className="absolute inset-0">
          <div className="absolute top-20 right-20 w-96 h-96 bg-primary/5 rounded-full blur-3xl"></div>
          <div className="absolute bottom-20 left-20 w-80 h-80 bg-primary/10 rounded-full blur-3xl"></div>
        </div>

        <div className="relative z-10 container mx-auto px-4 pt-32 pb-20">
          <div className="grid lg:grid-cols-2 gap-16 items-center min-h-[70vh]">
            {/* Content Side */}
            <div className="space-y-8 max-w-2xl">
              {/* Badge */}
              <Badge variant="secondary" className="inline-flex items-center gap-2 bg-primary-500 border border-primary/20 text-white hover:bg-primary/5">
                <div className="w-2 h-2 bg-primary-50 rounded-full animate-pulse"></div>
                Award-winning logistics services
              </Badge>

              {/* Main Heading */}
              <div className="space-y-4">
                <h1 className="text-5xl lg:text-6xl font-bold leading-tight">
                  Your trusted{" "}
                  <span className="bg-gradient-to-r from-primary-200 to-primary-100 bg-clip-text text-transparent">
                  African logistics
                </span>{" "}
                  partner
                </h1>

                <p className="text-xl leading-relaxed max-w-lg">
                  Global experts in container shipping, warehousing and supply chain management,
                  backed by our proven technology and African market expertise.
                </p>
              </div>

              {/* CTA Buttons */}
              <div className="flex flex-col sm:flex-row gap-4">
                <Button
                    size="lg"
                    className="px-8 py-4 font-semibold rounded-full shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300"
                >
                  Explore Our Services
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>

                <Button
                    variant="outline"
                    size="lg"
                    className="px-8 py-4 font-semibold rounded-full transition-all duration-300 text-primary"
                >
                  Get Quote
                </Button>
              </div>

              {/* Trust Indicators */}
              <div className="flex items-center gap-8 pt-8 border-t border-border">
                <div className="text-center">
                  <div className="text-2xl font-bold ">500+</div>
                  <div className="text-sm text-gray-100">Containers Shipped</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold ">15+</div>
                  <div className="text-sm text-gray-100">Countries Served</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold ">99.9%</div>
                  <div className="text-sm text-gray-100">On-Time Delivery</div>
                </div>
              </div>
            </div>

            {/* Image Side */}
            <div className="relative">
              <Card className="overflow-hidden shadow-2xl border-0">
                <div className="relative">
                  <Image
                      src="/Banner.png"
                      alt="Ubuntu Logistics Operations"
                      width={600}
                      height={400}
                      className="w-full h-auto object-cover"
                      priority
                  />

                  {/* Overlay Card */}
                  <Card className="absolute bottom-6 left-6 right-6 bg-background/95 backdrop-blur-sm border shadow-xl">
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="text-sm text-gray-100 mb-1">Next Shipment</div>
                          <div className="font-semibold ">Nairobi → Dar es Salaam</div>
                        </div>
                        <div className="text-right">
                          <div className="text-sm text-gray-100 mb-1">Status</div>
                          <Badge variant="default" className="bg-green-500 hover:bg-green-600 text-white">
                            <div className="w-2 h-2 bg-white rounded-full mr-2"></div>
                            On Track
                          </Badge>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </Card>
            </div>
          </div>

          {/* Scroll Indicator */}
          <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 flex flex-col items-center space-y-0.5 animate-bounce">
            <span className="text-gray-100 text-sm font-medium">Scroll to find out more</span>
            <Button
                variant="ghost"
                size="icon"
                onClick={scrollToNext}
                className="text-gray-100 hover:text-primary hover:bg-primary-100 rounded-full"
            >
              <ChevronDown className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </section>
  );
}