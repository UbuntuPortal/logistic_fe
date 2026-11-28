"use client";

import { useState } from "react";
import Image from "next/image";
import {
  ChevronRight,
  ChevronLeft,
  Calendar,
  ArrowUpRight,
  Leaf,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

export default function NewsSection() {
  const [activeTestimonial, setActiveTestimonial] = useState(0);

  const newsItems = [
    {
      id: 1,
      title: "Ubuntu Logistics Expands Digital Platform Capabilities",
      excerpt:
        "New AI-powered features help businesses optimize supply chain decisions and reduce costs by up to 25% across African routes.",
      image: "/container.png",
      date: "March 15, 2025",
      category: "Technology",
      readTime: "3 min read",
    },
    {
      id: 2,
      title: "Strategic Warehouse Network Expansion",
      excerpt:
        "Opening five new distribution centers across Kenya, Tanzania, and Uganda to serve growing e-commerce demand.",
      image: "/ware.png",
      date: "March 10, 2025",
      category: "Infrastructure",
      readTime: "4 min read",
    },
  ];

  const testimonials = [
    {
      name: "Sarah Okonkwo",
      title: "Head of Supply Chain",
      company: "AfricaTrade Solutions",
      content:
        "Ubuntu Logistics transformed our operations with their digital platform. We've seen a 30% reduction in costs and significant improvements in delivery times across East Africa.",
      logo: "/placeholder.svg",
    },
    {
      name: "Michael Banda",
      title: "Operations Director",
      company: "Continental Goods Ltd",
      content:
        "Their team understands African logistics complexities and provides solutions that actually work. The visibility and control we now have is unprecedented.",
      logo: "/placeholder.svg",
    },
  ];

  const nextTestimonial = () => {
    setActiveTestimonial(prev => (prev + 1) % testimonials.length);
  };

  const prevTestimonial = () => {
    setActiveTestimonial(
      prev => (prev - 1 + testimonials.length) % testimonials.length
    );
  };

  return (
    <div className="bg-background">
      {/* News Section */}
      <section className="py-20">
        <div className="mx-auto max-w-7xl px-4">
          <div className="mb-16 text-center">
            <h2 className="mb-4 text-4xl font-bold text-foreground">
              Latest insights and{" "}
              <span className="bg-gradient-to-r from-primary to-primary/80 bg-clip-text text-transparent">
                updates
              </span>
            </h2>
            <p className="mx-auto max-w-2xl text-xl text-muted-foreground">
              Stay informed about developments in African logistics and supply
              chain innovation
            </p>
          </div>

          <div className="mb-12 grid gap-8 md:grid-cols-2">
            {newsItems.map(item => (
              <Card
                key={item.id}
                className="group transform overflow-hidden border shadow-lg transition-all duration-500 hover:-translate-y-2 hover:shadow-2xl"
              >
                <div className="relative h-48 overflow-hidden">
                  <Image
                    src={item.image}
                    alt={item.title}
                    fill
                    className="object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  <Badge
                    variant="secondary"
                    className="absolute left-4 top-4 border bg-background/90 text-foreground backdrop-blur-sm"
                  >
                    {item.category}
                  </Badge>
                  <div className="absolute right-4 top-4 rounded-full bg-background/90 p-2 opacity-0 backdrop-blur-sm transition-opacity duration-300 group-hover:opacity-100">
                    <ArrowUpRight className="h-4 w-4 text-foreground" />
                  </div>
                </div>

                <CardContent className="p-8">
                  <div className="mb-4 flex items-center gap-4 text-sm text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <Calendar className="h-4 w-4" />
                      {item.date}
                    </div>
                    <Separator orientation="vertical" className="h-4" />
                    <span>{item.readTime}</span>
                  </div>

                  <h3 className="mb-3 line-clamp-2 text-xl font-bold text-foreground transition-colors duration-300 group-hover:text-primary">
                    {item.title}
                  </h3>

                  <p className="mb-6 line-clamp-3 leading-relaxed text-muted-foreground">
                    {item.excerpt}
                  </p>

                  <Button
                    variant="ghost"
                    className="group/btn h-auto p-0 font-semibold text-primary hover:text-primary/80"
                  >
                    Read more
                    <ChevronRight className="ml-1 h-4 w-4 transition-transform duration-200 group-hover/btn:translate-x-1" />
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="text-center">
            <Button
              variant="outline"
              className="rounded-full px-8 py-3 font-semibold transition-all duration-300"
            >
              View all insights
              <ChevronRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </div>
      </section>

      {/* Sustainability Section */}
      <section className="bg-gradient-to-br from-green-50 to-emerald-50 py-20 dark:from-green-950/20 dark:to-emerald-950/20">
        <div className="mx-auto max-w-7xl px-4">
          <div className="grid items-center gap-16 lg:grid-cols-2">
            <div className="space-y-8">
              <div className="space-y-4">
                <Badge
                  variant="secondary"
                  className="inline-flex items-center gap-2 border border-green-200 bg-green-100 text-green-700 hover:bg-green-200 dark:border-green-800 dark:bg-green-900/50 dark:text-green-300"
                >
                  <Leaf className="h-4 w-4" />
                  Sustainable Logistics
                </Badge>

                <h2 className="text-4xl font-bold leading-tight text-foreground">
                  Ship towards a more{" "}
                  <span className="bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
                    sustainable future
                  </span>
                </h2>
                <Separator className="h-1 w-20 bg-gradient-to-r from-green-500 to-emerald-600" />
              </div>

              <p className="text-xl leading-relaxed text-muted-foreground">
                Our comprehensive sustainability tools help you track, reduce
                and offset Scope 3 supply chain emissions, using accredited data
                to build strategies that create tangible benefits for the
                environment and your business.
              </p>

              <div className="grid gap-6 sm:grid-cols-2">
                <Card className="border bg-background shadow-lg">
                  <CardContent className="p-6 text-center">
                    <div className="mb-2 text-3xl font-bold text-green-600">
                      25%
                    </div>
                    <div className="text-muted-foreground">
                      Average emission reduction
                    </div>
                  </CardContent>
                </Card>
                <Card className="border bg-background shadow-lg">
                  <CardContent className="p-6 text-center">
                    <div className="mb-2 text-3xl font-bold text-green-600">
                      100%
                    </div>
                    <div className="text-muted-foreground">
                      Carbon offset programs
                    </div>
                  </CardContent>
                </Card>
              </div>

              <Button
                size="lg"
                className="transform rounded-full bg-gradient-to-r from-green-600 to-emerald-600 px-8 py-4 font-semibold text-white shadow-lg transition-all duration-300 hover:scale-105 hover:from-green-700 hover:to-emerald-700 hover:shadow-xl"
              >
                Learn about sustainability
                <ChevronRight className="ml-2 h-5 w-5" />
              </Button>
            </div>

            <div className="relative">
              <Card className="overflow-hidden border-0 bg-gradient-to-br from-green-500 to-emerald-600 shadow-2xl">
                <CardContent className="p-8">
                  <Image
                    src="/BannerTruck.png"
                    alt="Sustainable Logistics"
                    width={500}
                    height={400}
                    className="h-auto w-full rounded-2xl object-cover"
                  />
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="bg-background py-20">
        <div className="mx-auto max-w-4xl px-4">
          <div className="mb-16 text-center">
            <h2 className="mb-4 text-4xl font-bold text-foreground">
              Trusted by businesses{" "}
              <span className="bg-gradient-to-r from-primary to-primary/80 bg-clip-text text-transparent">
                across Africa
              </span>
            </h2>
            <p className="text-xl text-muted-foreground">
              See how we're helping companies optimize their supply chains
            </p>
          </div>

          <div className="relative">
            <Card className="border bg-gradient-to-br from-muted/50 to-background shadow-xl">
              <CardContent className="space-y-8 p-12 text-center">
                <blockquote className="text-2xl font-medium leading-relaxed text-foreground">
                  "{testimonials[activeTestimonial].content}"
                </blockquote>

                <div className="flex items-center justify-center gap-6">
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
                    <span className="text-2xl font-bold text-primary">
                      {testimonials[activeTestimonial].name.charAt(0)}
                    </span>
                  </div>
                  <div className="text-left">
                    <div className="text-lg font-bold text-foreground">
                      {testimonials[activeTestimonial].name}
                    </div>
                    <div className="font-semibold text-primary">
                      {testimonials[activeTestimonial].title}
                    </div>
                    <div className="text-muted-foreground">
                      {testimonials[activeTestimonial].company}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Navigation */}
            <Button
              variant="outline"
              size="icon"
              onClick={prevTestimonial}
              className="absolute left-4 top-1/2 -translate-y-1/2 rounded-full border bg-background shadow-lg hover:border-primary hover:bg-primary/10"
            >
              <ChevronLeft className="h-5 w-5" />
            </Button>

            <Button
              variant="outline"
              size="icon"
              onClick={nextTestimonial}
              className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full border bg-background shadow-lg hover:border-primary hover:bg-primary/10"
            >
              <ChevronRight className="h-5 w-5" />
            </Button>
          </div>

          {/* Pagination */}
          <div className="mt-8 flex items-center justify-center gap-3">
            {testimonials.map((_, index) => (
              <button
                key={index}
                onClick={() => setActiveTestimonial(index)}
                className={`h-3 w-3 rounded-full transition-all duration-300 ${
                  activeTestimonial === index
                    ? "scale-125 bg-primary"
                    : "bg-muted-foreground/30 hover:bg-muted-foreground/50"
                }`}
              />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
