"use client";

import { useState } from "react";
import Image from "next/image";
import { ChevronRight, ChevronLeft, Star, Bell, Calendar, ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function FeatureNews() {
  const [activeTestimonial, setActiveTestimonial] = useState(0);

  const newsItems = [
    {
      id: 1,
      title: "Ubuntu Logistics Launches Container Consolidation Service",
      excerpt: "New LCL (Less than Container Load) services now available for small and medium businesses looking to optimize shipping costs across Africa.",
      image: "/truck.png",
      date: "March 15, 2025",
      category: "Service Launch",
      readTime: "3 min read"
    },
    {
      id: 2,
      title: "Expanding Warehouse Network Across East Africa",
      excerpt: "Opening new distribution centers in Kenya, Tanzania, and Uganda to serve growing demand for integrated logistics solutions.",
      image: "/container.png",
      date: "March 10, 2025",
      category: "Expansion",
      readTime: "5 min read"
    },
    {
      id: 3,
      title: "Strategic Partnership with Local Suppliers",
      excerpt: "Building stronger supply chains through partnerships with verified local suppliers and manufacturers across the continent.",
      image: "/ware.png",
      date: "March 5, 2025",
      category: "Partnership",
      readTime: "4 min read"
    }
  ];

  const testimonials = [
    {
      name: "Sarah Okonkwo",
      title: "Import/Export Manager",
      company: "AfricaTrade Solutions",
      rating: 5,
      content: "Ubuntu Logistics transformed our supply chain operations. Their integrated solutions reduced our shipping costs by 30% while improving delivery times across East Africa.",
      avatar: "/placeholder.svg"
    },
    {
      name: "Michael Banda",
      title: "Operations Director",
      company: "Continental Goods Ltd",
      rating: 5,
      content: "Exceptional service and reliability. Ubuntu's team understands the complexities of African logistics and provides solutions that actually work for local businesses.",
      avatar: "/placeholder.svg"
    },
    {
      name: "Amina Hassan",
      title: "CEO",
      company: "East Coast Distributors",
      rating: 5,
      content: "Professional, efficient, and always on time. Ubuntu Logistics has been instrumental in scaling our business across multiple African markets.",
      avatar: "/placeholder.svg"
    }
  ];

  const nextTestimonial = () => {
    setActiveTestimonial((prev) => (prev + 1) % testimonials.length);
  };

  const prevTestimonial = () => {
    setActiveTestimonial((prev) => (prev - 1 + testimonials.length) % testimonials.length);
  };

  return (
      <div className="bg-white py-20">
        <div className="max-w-7xl mx-auto px-4">
          {/* Feature News Section */}
          <div className="mb-20">
            {/* Header */}
            <div className="flex items-center justify-between mb-12">
              <div className="flex items-center gap-4">
                <div className="bg-gradient-to-br from-orange-100 to-red-100 p-3 rounded-2xl">
                  <Image
                      src="/LogoU.png"
                      alt="Ubuntu Logistics Logo"
                      width={40}
                      height={40}
                      className="object-contain"
                  />
                </div>
                <div>
                  <h2 className="text-3xl md:text-4xl font-bold text-gray-900">
                    Latest{" "}
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-red-600">
                    News & Updates
                  </span>
                  </h2>
                  <p className="text-gray-600 mt-2">Stay informed about our latest developments</p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="relative">
                  <Button variant="outline" size="icon" className="rounded-full border-gray-200 hover:border-orange-500">
                    <Bell className="h-5 w-5" />
                  </Button>
                  <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full flex items-center justify-center">
                    <span className="text-white text-xs font-bold">3</span>
                  </div>
                </div>
                <Button
                    variant="ghost"
                    className="text-orange-600 hover:text-orange-700 font-semibold group"
                >
                  View All News
                  <ChevronRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform duration-200" />
                </Button>
              </div>
            </div>

            {/* News Grid */}
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {newsItems.map((item, index) => (
                  <Card
                      key={item.id}
                      className="group overflow-hidden border-0 shadow-lg hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2"
                  >
                    <div className="relative overflow-hidden">
                      <Image
                          src={item.image}
                          alt={item.title}
                          width={400}
                          height={250}
                          className="w-full h-48 object-cover group-hover:scale-110 transition-transform duration-700"
                      />
                      <div className="absolute top-4 left-4">
                    <span className="bg-gradient-to-r from-orange-500 to-red-600 text-white px-3 py-1 rounded-full text-xs font-semibold">
                      {item.category}
                    </span>
                      </div>
                      <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm rounded-full p-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                        <ArrowUpRight className="h-4 w-4 text-gray-700" />
                      </div>
                    </div>

                    <div className="p-6 space-y-4">
                      <div className="flex items-center gap-4 text-sm text-gray-500">
                        <div className="flex items-center gap-1">
                          <Calendar className="h-4 w-4" />
                          {item.date}
                        </div>
                        <span>•</span>
                        <span>{item.readTime}</span>
                      </div>

                      <h3 className="font-bold text-lg text-gray-900 group-hover:text-orange-600 transition-colors duration-300 line-clamp-2">
                        {item.title}
                      </h3>

                      <p className="text-gray-600 text-sm leading-relaxed line-clamp-3">
                        {item.excerpt}
                      </p>

                      <Button
                          variant="ghost"
                          className="text-orange-600 hover:text-orange-700 p-0 h-auto font-semibold group/btn"
                      >
                        Read More
                        <ChevronRight className="w-4 h-4 ml-1 group-hover/btn:translate-x-1 transition-transform duration-200" />
                      </Button>
                    </div>
                  </Card>
              ))}
            </div>
          </div>

          {/* Testimonials Section */}
          <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-3xl p-12">
            <div className="text-center mb-12">
              <div className="flex justify-center mb-6">
                <div className="bg-gradient-to-br from-orange-100 to-red-100 p-4 rounded-2xl">
                  <Image
                      src="/LogoU.png"
                      alt="Ubuntu Logistics Logo"
                      width={50}
                      height={50}
                      className="object-contain"
                  />
                </div>
              </div>
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
                What Our{" "}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-red-600">
                Clients Say
              </span>
              </h2>
              <p className="text-gray-600 max-w-2xl mx-auto">
                Trusted by businesses across Africa for reliable logistics solutions
              </p>
            </div>

            <div className="max-w-4xl mx-auto">
              <div className="relative">
                {/* Testimonial Content */}
                <div className="bg-white rounded-2xl p-8 shadow-xl border border-gray-100">
                  <div className="text-center space-y-6">
                    {/* Stars */}
                    <div className="flex justify-center gap-1">
                      {[...Array(5)].map((_, i) => (
                          <Star
                              key={i}
                              className="w-6 h-6 fill-yellow-400 text-yellow-400"
                          />
                      ))}
                    </div>

                    {/* Quote */}
                    <blockquote className="text-xl text-gray-700 leading-relaxed max-w-3xl mx-auto">
                      "{testimonials[activeTestimonial].content}"
                    </blockquote>

                    {/* Author Info */}
                    <div className="flex items-center justify-center gap-4 pt-6 border-t border-gray-100">
                      <div className="w-16 h-16 rounded-full bg-gradient-to-br from-orange-100 to-red-100 flex items-center justify-center">
                      <span className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-red-600">
                        {testimonials[activeTestimonial].name.charAt(0)}
                      </span>
                      </div>
                      <div className="text-left">
                        <div className="font-bold text-gray-900 text-lg">
                          {testimonials[activeTestimonial].name}
                        </div>
                        <div className="text-orange-600 font-semibold">
                          {testimonials[activeTestimonial].title}
                        </div>
                        <div className="text-gray-500 text-sm">
                          {testimonials[activeTestimonial].company}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Navigation Buttons */}
                <Button
                    variant="outline"
                    size="icon"
                    onClick={prevTestimonial}
                    className="absolute left-4 top-1/2 -translate-y-1/2 rounded-full bg-white shadow-lg border-gray-200 hover:border-orange-500 hover:bg-orange-50"
                >
                  <ChevronLeft className="h-5 w-5" />
                </Button>

                <Button
                    variant="outline"
                    size="icon"
                    onClick={nextTestimonial}
                    className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full bg-white shadow-lg border-gray-200 hover:border-orange-500 hover:bg-orange-50"
                >
                  <ChevronRight className="h-5 w-5" />
                </Button>
              </div>

              {/* Pagination Dots */}
              <div className="flex justify-center items-center mt-8 gap-3">
                {testimonials.map((_, index) => (
                    <button
                        key={index}
                        onClick={() => setActiveTestimonial(index)}
                        className={`w-3 h-3 rounded-full transition-all duration-300 ${
                            activeTestimonial === index
                                ? "bg-gradient-to-r from-orange-500 to-red-600 scale-125"
                                : "bg-gray-300 hover:bg-gray-400"
                        }`}
                    />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
  );
}