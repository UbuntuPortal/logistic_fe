import Image from "next/image";
import { Button } from "@/components/ui/button";
import { ArrowRight, BarChart3, Eye, Users, Zap } from "lucide-react";

export default function PlatformSection() {
  const features = [
    {
      icon: Eye,
      title: "Enhanced Visibility",
      description: "Track products at SKU level with real-time updates"
    },
    {
      icon: BarChart3,
      title: "Performance Monitoring",
      description: "Monitor KPIs and catch exceptions before they impact you"
    },
    {
      icon: Users,
      title: "Advanced Collaboration",
      description: "Seamless communication with all supply chain partners"
    },
    {
      icon: Zap,
      title: "Reliable Data",
      description: "Make smarter decisions with accurate, real-time information"
    }
  ];

  return (
      <section className="py-20 bg-gradient-to-br from-slate-50 to-white">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            {/* Image Side */}
            <div className="relative">
              <div className="relative rounded-3xl overflow-hidden shadow-2xl bg-gradient-primary p-8">
                <Image
                    src="/upl.png"
                    alt="Ubuntu Logistics Platform"
                    width={600}
                    height={400}
                    className="w-full h-auto object-cover rounded-2xl"
                    priority
                />

                {/* Floating Analytics Card */}
                <div className="absolute -bottom-6 -right-6 bg-white rounded-2xl p-6 shadow-xl border border-gray-100 hidden lg:block">
                  <div className="flex items-center gap-4">
                    <div className="bg-green-100 p-3 rounded-xl">
                      <BarChart3 className="h-6 w-6 text-green-600" />
                    </div>
                    <div>
                      <div className="text-sm text-gray-600">Cost Savings</div>
                      <div className="text-2xl font-bold text-gray-900">25%</div>
                    </div>
                  </div>
                </div>

                {/* Floating Tracking Card */}
                <div className="absolute -top-6 -left-6 bg-white rounded-2xl p-6 shadow-xl border border-gray-100 hidden lg:block">
                  <div className="flex items-center gap-4">
                    <div className="bg-blue-100 p-3 rounded-xl">
                      <Eye className="h-6 w-6 text-blue-600" />
                    </div>
                    <div>
                      <div className="text-sm text-gray-600">Active Shipments</div>
                      <div className="text-2xl font-bold text-gray-900">847</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Content Side */}
            <div className="space-y-8">
              <div className="space-y-4">
                <h2 className="text-4xl md:text-5xl font-bold text-gray-900 leading-tight">
                  Smarter decisions with the{" "}
                  <span className="text-gradient-primary">
                  Ubuntu platform
                </span>
                </h2>
                <div className="w-20 h-1 bg-gradient-primary rounded-full" />
              </div>

              <p className="text-xl text-gray-600 leading-relaxed">
                Build a resilient supply chain, improve strategies and make smarter choices
                with reliable data, enhanced visibility and advanced collaboration tools
                designed for African markets.
              </p>

              {/* Features Grid */}
              <div className="grid sm:grid-cols-2 gap-6">
                {features.map((feature, index) => (
                    <div key={index} className="flex items-start gap-4 group">
                      <div className="bg-primary-100 p-3 rounded-xl group-hover:scale-110 transition-transform duration-300">
                        <feature.icon className="h-6 w-6 text-primary-600" />
                      </div>
                      <div>
                        <h4 className="font-bold text-gray-900 mb-2">
                          {feature.title}
                        </h4>
                        <p className="text-gray-600 text-sm leading-relaxed">
                          {feature.description}
                        </p>
                      </div>
                    </div>
                ))}
              </div>

              {/* CTA */}
              <div className="pt-4">
                <Button
                    size="lg"
                    className="bg-gradient-primary hover:bg-primary-700 text-white px-8 py-4 rounded-full font-semibold shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300"
                >
                  Explore our platform
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>
  );
}