import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, BarChart3, Eye, Users, Zap } from "lucide-react";

export default function PlatformSection() {
  const features = [
    {
      icon: Eye,
      title: "Enhanced Visibility",
      description: "Track products at SKU level with real-time updates",
    },
    {
      icon: BarChart3,
      title: "Performance Monitoring",
      description: "Monitor KPIs and catch exceptions before they impact you",
    },
    {
      icon: Users,
      title: "Advanced Collaboration",
      description: "Seamless communication with all supply chain partners",
    },
    {
      icon: Zap,
      title: "Reliable Data",
      description:
        "Make smarter decisions with accurate, real-time information",
    },
  ];

  return (
    <section className="bg-gradient-to-br from-muted/50 to-background py-20">
      <div className="mx-auto max-w-7xl px-4">
        <div className="grid items-center gap-16 lg:grid-cols-2">
          {/* Image Side */}
          <div className="relative">
            <Card className="overflow-hidden border-0 bg-primary shadow-2xl">
              <CardContent className="p-8">
                <Image
                  src="/upl.png"
                  alt="Ubuntu Logistics Platform"
                  width={600}
                  height={400}
                  className="h-auto w-full rounded-2xl object-cover"
                  priority
                />
              </CardContent>
            </Card>

            {/* Floating Analytics Card */}
            <Card className="absolute -bottom-6 -right-6 hidden border shadow-xl lg:block">
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="rounded-xl bg-green-100 p-3">
                    <BarChart3 className="h-6 w-6 text-green-600" />
                  </div>
                  <div>
                    <div className="text-sm text-muted-foreground">
                      Cost Savings
                    </div>
                    <div className="text-2xl font-bold text-foreground">
                      25%
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Floating Tracking Card */}
            <Card className="absolute -left-6 -top-6 hidden border shadow-xl lg:block">
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="rounded-xl bg-blue-100 p-3">
                    <Eye className="h-6 w-6 text-blue-600" />
                  </div>
                  <div>
                    <div className="text-sm text-muted-foreground">
                      Active Shipments
                    </div>
                    <div className="text-2xl font-bold text-foreground">
                      847
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Content Side */}
          <div className="space-y-8">
            <div className="space-y-4">
              <h2 className="text-4xl font-bold leading-tight text-foreground md:text-5xl">
                Smarter decisions with the{" "}
                <span className="bg-gradient-to-r from-primary to-primary/80 bg-clip-text text-transparent">
                  Ubuntu platform
                </span>
              </h2>
              <div className="h-1 w-20 rounded-full bg-primary" />
            </div>

            <p className="text-xl leading-relaxed text-muted-foreground">
              Build a resilient supply chain, improve strategies and make
              smarter choices with reliable data, enhanced visibility and
              advanced collaboration tools designed for African markets.
            </p>

            {/* Features Grid */}
            <div className="grid gap-6 sm:grid-cols-2">
              {features.map((feature, index) => (
                <Card
                  key={index}
                  className="group border-0 shadow-sm transition-shadow hover:shadow-md"
                >
                  <CardContent className="p-6">
                    <div className="flex items-start gap-4">
                      <div className="flex-shrink-0 rounded-xl bg-primary/10 p-3 transition-transform duration-300 group-hover:scale-110">
                        <feature.icon className="h-6 w-6 text-primary" />
                      </div>
                      <div>
                        <h4 className="mb-2 font-bold text-foreground">
                          {feature.title}
                        </h4>
                        <p className="text-sm leading-relaxed text-muted-foreground">
                          {feature.description}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* CTA */}
            <div className="pt-4">
              <Button
                size="lg"
                className="transform rounded-full px-8 py-4 font-semibold shadow-lg transition-all duration-300 hover:scale-105 hover:shadow-xl"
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
