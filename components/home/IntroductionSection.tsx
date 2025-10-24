import Image from "next/image";
import Link from "next/link";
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
      description: "Proven track record across African markets",
    },
    {
      icon: Users,
      value: "500+",
      label: "Happy Clients",
      description: "Businesses trusting our solutions",
    },
    {
      icon: Globe,
      value: "15+",
      label: "Countries",
      description: "Connected across Africa",
    },
    {
      icon: TrendingUp,
      value: "99.9%",
      label: "Reliability",
      description: "On-time delivery performance",
    },
  ];

  const benefits = [
    {
      title: "Personalised Solutions",
      description: "Tailored to African market needs",
    },
    {
      title: "Technology-Driven",
      description: "AI-powered logistics platform",
    },
    {
      title: "Local Expertise",
      description: "Deep understanding of African logistics",
    },
    {
      title: "Global Standards",
      description: "International quality and reliability",
    },
  ];

  return (
    <section className="bg-background py-20">
      <div className="mx-auto max-w-7xl px-4">
        {/* Main Content */}
        <div className="mb-20 grid items-center gap-16 lg:grid-cols-2">
          {/* Content Side */}
          <div className="space-y-8">
            <div className="space-y-6">
              <Badge
                variant="secondary"
                className="inline-flex items-center gap-2 border border-primary/20 bg-primary/10 text-primary hover:bg-primary/20"
              >
                <div className="h-2 w-2 rounded-full bg-primary"></div>
                Ubuntu Logistics - Part of Indo-Trans Corporation
              </Badge>

              <h2 className="text-4xl font-bold leading-tight text-foreground md:text-5xl">
                Ubuntu Logistics is a{" "}
                <span className="bg-gradient-to-r from-primary to-primary/80 bg-clip-text text-transparent">
                  global digital
                </span>{" "}
                freight forwarder
              </h2>
              <Separator className="h-1 w-20 bg-primary" />
            </div>

            <div className="space-y-6 text-lg leading-relaxed text-muted-foreground">
              <p>
                Ubuntu Logistics is empowering businesses across Africa to make
                their supply chain a competitive advantage. As part of
                Indo-Trans Logistics Corporation, we combine global expertise
                with deep local knowledge.
              </p>
              <p>
                We do this by providing personalised solutions and
                technology-driven insights to help our customers make smarter
                decisions for their African supply chain operations.
              </p>
            </div>

            {/* Key Benefits */}
            <div className="grid gap-4 sm:grid-cols-2">
              {benefits.map((benefit, index) => (
                <Card key={index} className="border-0 shadow-sm">
                  <CardContent className="p-4">
                    <div className="flex items-start gap-3">
                      <div className="mt-3 h-2 w-2 flex-shrink-0 rounded-full bg-primary"></div>
                      <div>
                        <div className="mb-1 font-semibold text-foreground">
                          {benefit.title}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {benefit.description}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            <Link
              href="https://ubuntuafrica.tech"
              target="_blank"
              className="mt-4"
            >
              <Button
                size="lg"
                className="transform rounded-full px-8 py-4 font-semibold shadow-lg transition-all duration-300 hover:scale-105 hover:shadow-xl"
              >
                Learn more about us
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
          </div>

          {/* Image Side */}
          <div className="relative">
            <Card className="overflow-hidden border-0 shadow-2xl">
              <div className="relative">
                <Image
                  src="/HeroImage.webp"
                  alt="Ubuntu Logistics Team"
                  width={600}
                  height={500}
                  className="h-auto w-full object-cover"
                  priority
                />

                {/* Overlay Card */}
                <Card className="absolute bottom-6 left-6 right-6 border bg-background/95 shadow-xl backdrop-blur-sm">
                  <CardContent className="p-6 text-center">
                    <div className="mb-2 text-sm text-muted-foreground">
                      Trusted by businesses across
                    </div>
                    <div className="text-lg font-bold text-foreground">
                      15+ African Countries
                    </div>
                  </CardContent>
                </Card>
              </div>
            </Card>
          </div>
        </div>

        {/* Achievements Grid */}
        <Card className="border bg-gradient-to-br from-muted/50 to-background shadow-lg">
          <CardContent className="p-12">
            <div className="mb-12 text-center">
              <h3 className="mb-4 text-3xl font-bold text-foreground">
                Our Impact Across Africa
              </h3>
              <p className="text-lg text-muted-foreground">
                Building stronger supply chains with measurable results
              </p>
            </div>

            <div className="grid grid-cols-2 gap-8 lg:grid-cols-4">
              {achievements.map((achievement, index) => (
                <div key={index} className="group text-center">
                  <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary p-4 transition-transform duration-300 group-hover:scale-110">
                    <achievement.icon className="h-8 w-8 text-primary-foreground" />
                  </div>
                  <div className="mb-2 text-3xl font-bold text-foreground">
                    {achievement.value}
                  </div>
                  <div className="mb-1 font-semibold text-foreground">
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
