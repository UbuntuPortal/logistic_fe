"use client";

import { useState } from "react";
import Image from "next/image";
import { ChevronRight, ChevronLeft, Calendar, ArrowUpRight, Leaf } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function NewsSection() {
  const [activeTestimonial, setActiveTestimonial] = useState(0);

  const newsItems = [
    {
      id: 1,
      title: "Ubuntu Logistics Expands Digital Platform Capabilities",
      excerpt: "New AI-powered features help businesses optimize supply chain decisions and reduce costs by up to 25% across African routes.",
      image: "/container.png",
      date: "March 15, 2025",
      category: "Technology",
      readTime: "3 min read"
    },
    {
      id: 2,
      title: "Strategic Warehouse Network Expansion",
      excerpt: "Opening five new distribution centers across Kenya, Tanzania, and Uganda to serve growing e-commerce demand.",
      image: "/ware.png",
      date: "March 10, 2025",
      category: "Infrastructure",
      readTime: "4 min read"
    }
  ];

  const testimonials = [
    {
      name: "Sarah Okonkwo",
      title: "Head of Supply Chain",
      company: "AfricaTrade Solutions",
      content: "Ubuntu Logistics transformed our operations with their digital platform. We've seen a 30% reduction in costs and significant improvements in delivery times across East Africa.",
      logo: "/placeholder.svg"
    },
    {
      name: "Michael Banda",
      title: "Operations Director",
      company: "Continental Goods Ltd",
      content: "Their team understands African logistics complexities and provides solutions that actually work. The visibility and control we now have is unprecedented.",
      logo: "/placeholder.svg"
    }
  ];

  const nextTestimonial = () => {
    setActiveTestimonial((prev) => (prev + 1) % testimonials.length);
  };

  const prevTestimonial = () => {
    setActiveTestimonial((prev) => (prev - 1 + testimonials.length) % testimonials.length);
  };

  return (
      <div className="bg-white">
        {/* News Section */}
        <section className="py-20">
          <div className="max-w-7xl mx-auto px-4">
            <div className="text-center mb-16">
              <h2 className="text-4xl font-bold text-gray-900 mb-4">
                Latest insights and{" "}
                <span className="text-gradient-primary">
                updates
              </span>
              </h2>
              <p className="text-xl text-gray-600 max-w-2xl mx-auto">
                Stay informed about developments in African logistics and supply chain innovation
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-8 mb-12">
              {newsItems.map((item) => (
                  <Card
                      key={item.id}
                      className="group overflow-hidden border-0 shadow-lg hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2"
                  >
                    <div className="relative h-48 overflow-hidden">
                      <Image
                          src={item.image}
                          alt={item.title}
                          fill
                          className="object-cover group-hover:scale-110 transition-transform duration-700"
                      />
                      <div className="absolute top-4 left-4">
                    <span className="bg-white/90 backdrop-blur-sm text-gray-700 px-3 py-1 rounded-full text-xs font-semibold">
                      {item.category}
                    </span>
                      </div>
                      <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm rounded-full p-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                        <ArrowUpRight className="h-4 w-4 text-gray-700" />
                      </div>
                    </div>

                    <CardContent className="p-8">
                      <div className="flex items-center gap-4 text-sm text-gray-500 mb-4">
                        <div className="flex items-center gap-1">
                          <Calendar className="h-4 w-4" />
                          {item.date}
                        </div>
                        <span>•</span>
                        <span>{item.readTime}</span>
                      </div>

                      <h3 className="font-bold text-xl text-gray-900 group-hover:text-primary-600 transition-colors duration-300 mb-3 line-clamp-2">
                        {item.title}
                      </h3>

                      <p className="text-gray-600 leading-relaxed mb-6 line-clamp-3">
                        {item.excerpt}
                      </p>

                      <Button
                          variant="ghost"
                          className="text-primary-600 hover:text-primary-700 p-0 h-auto font-semibold group/btn"
                      >
                        Read more
                        <ChevronRight className="w-4 h-4 ml-1 group-hover/btn:translate-x-1 transition-transform duration-200" />
                      </Button>
                    </CardContent>
                  </Card>
              ))}
            </div>

            <div className="text-center">
              <Button
                  variant="outline"
                  className="border-2 border-gray-300 text-gray-700 hover:border-primary-600 hover:text-primary-600 px-8 py-3 rounded-full font-semibold transition-all duration-300"
              >
                View all insights
                <ChevronRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </div>
        </section>

        {/* Sustainability Section */}
        <section className="py-20 bg-gradient-to-br from-green-50 to-emerald-50">
          <div className="max-w-7xl mx-auto px-4">
            <div className="grid lg:grid-cols-2 gap-16 items-center">
              <div className="space-y-8">
                <div className="space-y-4">
                  <div className="inline-flex items-center gap-2 bg-green-100 rounded-full px-4 py-2 text-sm font-medium text-green-700">
                    <Leaf className="h-4 w-4" />
                    Sustainable Logistics
                  </div>

                  <h2 className="text-4xl font-bold text-gray-900 leading-tight">
                    Ship towards a more{" "}
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-600 to-emerald-600">
                    sustainable future
                  </span>
                  </h2>
                  <div className="w-20 h-1 bg-gradient-to-r from-green-500 to-emerald-600 rounded-full" />
                </div>

                <p className="text-xl text-gray-600 leading-relaxed">
                  Our comprehensive sustainability tools help you track, reduce and offset
                  Scope 3 supply chain emissions, using accredited data to build strategies
                  that create tangible benefits for the environment and your business.
                </p>

                <div className="grid sm:grid-cols-2 gap-6">
                  <div className="bg-white p-6 rounded-2xl shadow-lg">
                    <div className="text-3xl font-bold text-green-600 mb-2">25%</div>
                    <div className="text-gray-600">Average emission reduction</div>
                  </div>
                  <div className="bg-white p-6 rounded-2xl shadow-lg">
                    <div className="text-3xl font-bold text-green-600 mb-2">100%</div>
                    <div className="text-gray-600">Carbon offset programs</div>
                  </div>
                </div>

                <Button
                    size="lg"
                    className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white px-8 py-4 rounded-full font-semibold shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300"
                >
                  Learn about sustainability
                  <ChevronRight className="ml-2 h-5 w-5" />
                </Button>
              </div>

              <div className="relative">
                <div className="bg-gradient-to-br from-green-500 to-emerald-600 rounded-3xl p-8 shadow-2xl">
                  <Image
                      src="/BannerTruck.png"
                      alt="Sustainable Logistics"
                      width={500}
                      height={400}
                      className="w-full h-auto rounded-2xl object-cover"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Testimonials Section */}
        <section className="py-20 bg-white">
          <div className="max-w-4xl mx-auto px-4">
            <div className="text-center mb-16">
              <h2 className="text-4xl font-bold text-gray-900 mb-4">
                Trusted by businesses{" "}
                <span className="text-gradient-primary">
                across Africa
              </span>
              </h2>
              <p className="text-xl text-gray-600">
                See how we're helping companies optimize their supply chains
              </p>
            </div>

            <div className="relative">
              <Card className="p-12 border-0 shadow-xl bg-gradient-to-br from-gray-50 to-white">
                <div className="text-center space-y-8">
                  <blockquote className="text-2xl text-gray-700 leading-relaxed font-medium">
                    "{testimonials[activeTestimonial].content}"
                  </blockquote>

                  <div className="flex items-center justify-center gap-6">
                    <div className="w-16 h-16 rounded-full bg-gradient-primary-light flex items-center justify-center">
                    <span className="text-2xl font-bold text-gradient-primary">
                      {testimonials[activeTestimonial].name.charAt(0)}
                    </span>
                    </div>
                    <div className="text-left">
                      <div className="font-bold text-gray-900 text-lg">
                        {testimonials[activeTestimonial].name}
                      </div>
                      <div className="text-primary-600 font-semibold">
                        {testimonials[activeTestimonial].title}
                      </div>
                      <div className="text-gray-500">
                        {testimonials[activeTestimonial].company}
                      </div>
                    </div>
                  </div>
                </div>
              </Card>

              {/* Navigation */}
              <Button
                  variant="outline"
                  size="icon"
                  onClick={prevTestimonial}
                  className="absolute left-4 top-1/2 -translate-y-1/2 rounded-full bg-white shadow-lg border-gray-200 hover:border-primary-500 hover:bg-primary-50"
              >
                <ChevronLeft className="h-5 w-5" />
              </Button>

              <Button
                  variant="outline"
                  size="icon"
                  onClick={nextTestimonial}
                  className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full bg-white shadow-lg border-gray-200 hover:border-primary-500 hover:bg-primary-50"
              >
                <ChevronRight className="h-5 w-5" />
              </Button>
            </div>

            {/* Pagination */}
            <div className="flex justify-center items-center mt-8 gap-3">
              {testimonials.map((_, index) => (
                  <button
                      key={index}
                      onClick={() => setActiveTestimonial(index)}
                      className={`w-3 h-3 rounded-full transition-all duration-300 ${
                          activeTestimonial === index
                              ? "bg-gradient-primary scale-125"
                              : "bg-gray-300 hover:bg-gray-400"
                      }`}
                  />
              ))}
            </div>
          </div>
        </section>
      </div>
  );
}