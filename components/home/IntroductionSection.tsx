import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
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

  const benefits = [
    {
      title: "Personalised Solutions",
      description: "Tailored to African market needs"
    },
    {
      title: "Technology-Driven",
      description: "AI-powered logistics platform"
    },
    {
      title: "Local Expertise",
      description: "Deep understanding of African logistics"
    },
    {
      title: "Global Standards",
      description: "International quality and reliability"
    }
  ];

  return (
      <section className="py-20 bg-background">
        <div className="max-w-7xl mx-auto px-4">
          {/* Main Content */}
          <div className="grid lg:grid-cols-2 gap-16 items-center mb-20">
            {/* Content Side */}
            <div className="space-y-8">
              <div className="space-y-6">
                <Badge variant="secondary" className="inline-flex items-center gap-2 bg-primary/10 border border-primary/20 text-primary hover:bg-primary/20">
                  <div className="w-2 h-2 bg-primary rounded-full"></div>
                  Ubuntu Logistics - Part of Indo-Trans Corporation
                </Badge>

                <h2 className="text-4xl md:text-5xl font-bold text-foreground leading-tight">
                  Ubuntu Logistics is a{" "}
                  <span className="bg-gradient-to-r from-primary to-primary/80 bg-clip-text text-transparent">
                  global digital
                </span>{" "}
                  freight forwarder
                </h2>
                <Separator className="w-20 h-1 bg-primary" />
              </div>

              <div className="space-y-6 text-lg text-muted-foreground leading-relaxed">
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
                {benefits.map((benefit, index) => (
                    <Card key={index} className="border-0 shadow-sm">
                      <CardContent className="p-4">
                        <div className="flex items-start gap-3">
                          <div className="w-2 h-2 bg-primary rounded-full mt-3 flex-shrink-0"></div>
                          <div>
                            <div className="font-semibold text-foreground mb-1">{benefit.title}</div>
                            <div className="text-sm text-muted-foreground">{benefit.description}</div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                ))}
              </div>

              <Button
                  size="lg"
                  className="px-8 py-4 rounded-full font-semibold shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300"
              >
                Learn more about us
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </div>

            {/* Image Side */}
            <div className="relative">
              <Card className="overflow-hidden shadow-2xl border-0">
                <div className="relative">
                  <Image
                      src="/BannerTruck.png"
                      alt="Ubuntu Logistics Team"
                      width={600}
                      height={500}
                      className="w-full h-auto object-cover"
                      priority
                  />

                  {/* Overlay Card */}
                  <Card className="absolute bottom-6 left-6 right-6 bg-background/95 backdrop-blur-sm border shadow-xl">
                    <CardContent className="p-6 text-center">
                      <div className="text-sm text-muted-foreground mb-2">Trusted by businesses across</div>
                      <div className="font-bold text-foreground text-lg">15+ African Countries</div>
                    </CardContent>
                  </Card>
                </div>
              </Card>
            </div>
          </div>

          {/* Achievements Grid */}
          <Card className="bg-gradient-to-br from-muted/50 to-background border shadow-lg">
            <CardContent className="p-12">
              <div className="text-center mb-12">
                <h3 className="text-3xl font-bold text-foreground mb-4">
                  Our Impact Across Africa
                </h3>
                <p className="text-lg text-muted-foreground">
                  Building stronger supply chains with measurable results
                </p>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
                {achievements.map((achievement, index) => (
                    <div key={index} className="text-center group">
                      <div className="bg-primary p-4 rounded-2xl w-16 h-16 mx-auto mb-4 group-hover:scale-110 transition-transform duration-300 flex items-center justify-center">
                        <achievement.icon className="h-8 w-8 text-primary-foreground" />
                      </div>
                      <div className="text-3xl font-bold text-foreground mb-2">
                        {achievement.value}
                      </div>
                      <div className="font-semibold text-foreground mb-1">
                        {achievement.label}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {achievement.description}
                      </div>
                    </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </section>
  );
}