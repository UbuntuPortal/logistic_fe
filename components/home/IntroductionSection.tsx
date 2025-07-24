import Image from "next/image";
import { Button } from "@/components/ui/button";
import { ArrowRight, Award, Users, Globe, TrendingUp } from "lucide-react";

export default function IntroductionSection() {
  const achievements = [
    {
      icon: Award,
      value: "15+",
      label: "Years Experience",
      description: "Proven track record across African markets"
    },
    {
      icon: Users,
      value: "500+",
      label: "Happy Clients",
      description: "Businesses trusting our solutions"
    },
    {
      icon: Globe,
      value: "15+",
      label: "Countries",
      description: "Connected across Africa"
    },
    {
      icon: TrendingUp,
      value: "99.9%",
      label: "Reliability",
      description: "On-time delivery performance"
    }
  ];

  return (
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          {/* Main Content */}
          <div className="grid lg:grid-cols-2 gap-16 items-center mb-20">
            {/* Content Side */}
            <div className="space-y-8">
              <div className="space-y-6">
                <div
                    className="inline-flex items-center gap-2 bg-primary-50 border border-primary-200 rounded-full px-4 py-2 text-sm font-medium text-primary-700">
                  <div className="w-2 h-2 bg-primary-500 rounded-full"></div>
                  Ubuntu Logistics - Part of Indo-Trans Corporation
                </div>

                <h2 className="text-4xl md:text-5xl font-bold text-gray-900 leading-tight">
                  Ubuntu Logistics is a{" "}
                  <span className="text-gradient-primary">
                  global digital
                </span>{" "}
                  freight forwarder
                </h2>
                <div className="w-20 h-1 bg-gradient-primary rounded-full"/>
              </div>

              <div className="space-y-6 text-lg text-gray-600 leading-relaxed">
                <p>
                  Ubuntu Logistics is empowering businesses across Africa to make their
                  supply chain a competitive advantage. As part of Indo-Trans Logistics
                  Corporation, we combine global expertise with deep local knowledge.
                </p>
                <p>
                  We do this by providing personalised solutions and technology-driven
                  insights to help our customers make smarter decisions for their African
                  supply chain operations.
                </p>
              </div>

              {/* Key Benefits */}
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="flex items-start gap-3">
                  <div className="w-2 h-2 bg-primary-500 rounded-full mt-3 flex-shrink-0"></div>
                  <div>
                    <div className="font-semibold text-gray-900 mb-1">Personalised Solutions</div>
                    <div className="text-sm text-gray-600">Tailored to African market needs</div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-2 h-2 bg-primary-500 rounded-full mt-3 flex-shrink-0"></div>
                  <div>
                    <div className="font-semibold text-gray-900 mb-1">Technology-Driven</div>
                    <div className="text-sm text-gray-600">AI-powered logistics platform</div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-2 h-2 bg-primary-500 rounded-full mt-3 flex-shrink-0"></div>
                  <div>
                    <div className="font-semibold text-gray-900 mb-1">Local Expertise</div>
                    <div className="text-sm text-gray-600">Deep understanding of African logistics</div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-2 h-2 bg-primary-500 rounded-full mt-3 flex-shrink-0"></div>
                  <div>
                    <div className="font-semibold text-gray-900 mb-1">Global Standards</div>
                    <div className="text-sm text-gray-600">International quality and reliability</div>
                  </div>
                </div>
              </div>

              <Button
                  size="lg"
                  className="bg-gradient-primary hover:bg-primary-700 text-white px-8 py-4 rounded-full font-semibold shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300"
              >
                Learn more about us
                <ArrowRight className="ml-2 h-5 w-5"/>
              </Button>
            </div>

            {/* Image Side */}
            <div className="relative">
              <div className="relative rounded-3xl overflow-hidden shadow-2xl">
                <Image
                    src="/BannerTruck.png"
                    alt="Ubuntu Logistics Team"
                    width={600}
                    height={500}
                    className="w-full h-auto object-cover"
                    priority
                />

                {/* Overlay Card */}
                <div
                    className="absolute bottom-6 left-6 right-6 bg-white/95 backdrop-blur-sm p-6 rounded-2xl shadow-xl">
                  <div className="text-center">
                    <div className="text-sm text-gray-600 mb-2">Trusted by businesses across</div>
                    <div className="font-bold text-gray-900 text-lg">15+ African Countries</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Achievements Grid */}
          <div className="bg-gradient-to-br from-gray-50 to-white rounded-3xl p-12">
            <div className="text-center mb-12">
              <h3 className="text-3xl font-bold text-gray-900 mb-4">
                Our Impact Across Africa
              </h3>
              <p className="text-lg text-gray-600">
                Building stronger supply chains with measurable results
              </p>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
              {achievements.map((achievement, index) => (
                  <div key={index} className="text-center group">
                    <div
                        className="bg-gradient-primary p-4 rounded-2xl w-16 h-16 mx-auto mb-4 group-hover:scale-110 transition-transform duration-300">
                      <achievement.icon className="h-8 w-8 text-white"/>
                    </div>
                    <div className="text-3xl font-bold text-gray-900 mb-2">
                      {achievement.value}
                    </div>
                    <div className="font-semibold text-gray-900 mb-1">
                      {achievement.label}
                    </div>
                    <div className="text-sm text-gray-600">
                      {achievement.description}
                    </div>
                  </div>
              ))}
            </div>
          </div>
        </div>
      </section>
  );
}