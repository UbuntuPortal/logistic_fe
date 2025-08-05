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
      behavior: "smooth",
    });
  };

  return (
    <section className="relative min-h-screen overflow-hidden bg-gradient-to-br from-primary-900 to-primary-700 text-white">
      {/* Background Elements */}
      <div className="absolute inset-0">
        <div className="absolute right-20 top-20 h-96 w-96 rounded-full bg-primary/5 blur-3xl"></div>
        <div className="absolute bottom-20 left-20 h-80 w-80 rounded-full bg-primary/10 blur-3xl"></div>
      </div>

      <div className="container relative z-10 mx-auto px-4 pb-20 pt-32">
        <div className="grid min-h-[70vh] items-center gap-16 lg:grid-cols-2">
          {/* Content Side */}
          <div className="max-w-2xl space-y-8">
            {/* Badge */}
            <Badge
              variant="secondary"
              className="inline-flex items-center gap-2 border border-primary/20 bg-primary-500 text-white hover:bg-primary/5"
            >
              <div className="h-2 w-2 animate-pulse rounded-full bg-primary-50"></div>
              Award-winning logistics services
            </Badge>

            {/* Main Heading */}
            <div className="space-y-4">
              <h1 className="text-5xl font-bold leading-tight lg:text-6xl">
                Your trusted{" "}
                <span className="bg-gradient-to-r from-primary-200 to-primary-100 bg-clip-text text-transparent">
                  African logistics
                </span>{" "}
                partner
              </h1>

              <p className="max-w-lg text-xl leading-relaxed">
                Global experts in container shipping, warehousing and supply
                chain management, backed by our proven technology and African
                market expertise.
              </p>
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-col gap-4 sm:flex-row">
              <Button
                size="lg"
                className="transform rounded-full px-8 py-4 font-semibold shadow-lg transition-all duration-300 hover:scale-105 hover:shadow-xl"
              >
                Explore Our Services
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>

              <Button
                variant="outline"
                size="lg"
                className="rounded-full px-8 py-4 font-semibold text-primary transition-all duration-300"
              >
                Get Quote
              </Button>
            </div>

            {/* Trust Indicators */}
            <div className="flex items-center gap-8 border-t border-border pt-8">
              <div className="text-center">
                <div className="text-2xl font-bold">500+</div>
                <div className="text-sm text-gray-100">Containers Shipped</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold">15+</div>
                <div className="text-sm text-gray-100">Countries Served</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold">99.9%</div>
                <div className="text-sm text-gray-100">On-Time Delivery</div>
              </div>
            </div>
          </div>

          {/* Image Side */}
          <div className="relative">
            <Card className="overflow-hidden border-0 shadow-2xl">
              <div className="relative">
                <Image
                  src="/Banner.png"
                  alt="Ubuntu Logistics Operations"
                  width={600}
                  height={400}
                  className="h-auto w-full object-cover"
                  priority
                />

                {/* Overlay Card */}
                <Card className="absolute bottom-6 left-6 right-6 border bg-background/95 shadow-xl backdrop-blur-sm">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="mb-1 text-sm text-gray-100">
                          Next Shipment
                        </div>
                        <div className="font-semibold">
                          Nairobi → Dar es Salaam
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="mb-1 text-sm text-gray-100">Status</div>
                        <Badge
                          variant="default"
                          className="bg-green-500 text-white hover:bg-green-600"
                        >
                          <div className="mr-2 h-2 w-2 rounded-full bg-white"></div>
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
        <div className="absolute bottom-8 left-1/2 flex -translate-x-1/2 transform animate-bounce flex-col items-center space-y-0.5">
          <span className="text-sm font-medium text-gray-100">
            Scroll to find out more
          </span>
          <Button
            variant="ghost"
            size="icon"
            onClick={scrollToNext}
            className="rounded-full text-gray-100 hover:bg-primary-100 hover:text-primary"
          >
            <ChevronDown className="h-5 w-5" />
          </Button>
        </div>
      </div>
    </section>
  );
}
