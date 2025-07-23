import Image from "next/image";
import { Button } from "@/components/ui/button";
import { ArrowRight, CheckCircle } from "lucide-react";

export default function IntroductionSection() {
  const features = [
    "Market leader in Integrated Logistics Service",
    "High quality services for complex logistics needs",
    "Strategic value-added solutions for business growth",
    "Years of experience in South East Asia and Africa"
  ];

  return (
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            {/* Content Side */}
            <div className="space-y-8">
              {/* Logo & Badge */}
              <div className="flex items-center gap-4">
                <div className="bg-gradient-to-br from-orange-100 to-red-100 p-3 rounded-2xl">
                  <Image
                      src="/LogoU.png"
                      alt="Ubuntu Logistics Logo"
                      width={60}
                      height={60}
                      className="object-contain"
                  />
                </div>
                <div className="bg-gradient-to-r from-orange-500 to-red-600 text-white px-4 py-2 rounded-full text-sm font-semibold">
                  Leading Logistics Solutions
                </div>
              </div>

              {/* Heading */}
              <div className="space-y-4">
                <h2 className="text-4xl md:text-5xl font-bold text-gray-900 leading-tight">
                  Introduction to{" "}
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-red-600">
                  UBUNTU LOGISTICS
                </span>
                </h2>
                <div className="w-20 h-1 bg-gradient-to-r from-orange-500 to-red-600 rounded-full" />
              </div>

              {/* Description */}
              <div className="space-y-6 text-lg text-gray-600 leading-relaxed">
                <p>
                  Ubuntu Logistics is a business unit of Indo-Trans Logistics Corporation,
                  strategically positioned to serve Africa's rapidly expanding market with
                  comprehensive integrated logistics solutions.
                </p>
                <p>
                  We combine decades of expertise and experience from South East Asia
                  to deliver strategic value and innovative logistics solutions that
                  help our clients grow their businesses across the continent.
                </p>
              </div>

              {/* Features List */}
              <div className="space-y-4">
                {features.map((feature, index) => (
                    <div key={index} className="flex items-center gap-3 group">
                      <CheckCircle className="h-6 w-6 text-green-500 flex-shrink-0 group-hover:scale-110 transition-transform duration-200" />
                      <span className="text-gray-700 font-medium">{feature}</span>
                    </div>
                ))}
              </div>

              {/* CTA Button */}
              <Button
                  size="lg"
                  className="bg-gradient-to-r from-orange-500 to-red-600 hover:from-orange-600 hover:to-red-700 text-white px-8 py-3 rounded-full font-semibold shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300"
              >
                Learn More About Us
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </div>

            {/* Image Side */}
            <div className="relative">
              <div className="relative overflow-hidden rounded-3xl shadow-2xl">
                <Image
                    src="/BannerTruck.png"
                    alt="Ubuntu Logistics Operations"
                    width={700}
                    height={500}
                    className="w-full h-auto object-cover transform hover:scale-105 transition-transform duration-700"
                    priority
                />

                {/* Overlay with gradient */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 hover:opacity-100 transition-opacity duration-300" />
              </div>

              {/* Floating Elements */}
              <div className="absolute -top-6 -right-6 bg-white rounded-2xl p-4 shadow-xl border border-gray-100 hidden lg:block">
                <div className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-red-600">
                  15+
                </div>
                <div className="text-sm text-gray-600 font-medium">
                  Years Experience
                </div>
              </div>

              <div className="absolute -bottom-6 -left-6 bg-white rounded-2xl p-4 shadow-xl border border-gray-100 hidden lg:block">
                <div className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-red-600">
                  100%
                </div>
                <div className="text-sm text-gray-600 font-medium">
                  Client Satisfaction
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
  );
}