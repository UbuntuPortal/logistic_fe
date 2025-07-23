"use client";

import { useState, useEffect } from "react";
import { ChevronDown, Play, Pause } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function HeroSection() {
  const [isPlaying, setIsPlaying] = useState(true);
  const [videoRef, setVideoRef] = useState<HTMLVideoElement | null>(null);

  const toggleVideo = () => {
    if (videoRef) {
      if (isPlaying) {
        videoRef.pause();
      } else {
        videoRef.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const scrollToNext = () => {
    window.scrollTo({
      top: window.innerHeight,
      behavior: "smooth"
    });
  };

  return (
      <section className="relative h-screen overflow-hidden">
        {/* Background Video */}
        <video
            ref={setVideoRef}
            className="absolute top-0 left-0 w-full h-full object-cover"
            autoPlay
            loop
            muted
            playsInline
        >
          <source src="/herovid.mp4" type="video/mp4" />
          Your browser does not support the video tag.
        </video>

        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-black/40 to-black/60" />

        {/* Content */}
        <div className="relative z-10 h-full flex flex-col justify-center items-center text-white">
          <div className="text-center max-w-5xl mx-auto px-4 space-y-6">
            {/* Main Heading */}
            <h1 className="text-5xl md:text-7xl font-bold leading-tight">
              Welcome to{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-red-500">
              UBUNTU LOGISTICS
            </span>
            </h1>

            {/* Subheading */}
            <p className="text-xl md:text-2xl font-light text-gray-200 max-w-3xl mx-auto leading-relaxed">
              Integrated logistics solutions for Africa's fast-growing market.
              Part of Indo-Trans Logistics Corporation, delivering excellence across the continent.
            </p>

            {/* Call to Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mt-8">
              <Button
                  size="lg"
                  className="bg-gradient-to-r from-orange-500 to-red-600 hover:from-orange-600 hover:to-red-700 text-white px-8 py-3 text-lg font-semibold rounded-full shadow-2xl transform hover:scale-105 transition-all duration-300"
              >
                Explore Our Services
              </Button>
              <Button
                  variant="outline"
                  size="lg"
                  className="border-2 border-white text-white hover:bg-white hover:text-black px-8 py-3 text-lg font-semibold rounded-full backdrop-blur-sm transition-all duration-300"
              >
                Get Quote
              </Button>
            </div>
          </div>

          {/* Video Controls */}
          <Button
              variant="ghost"
              size="icon"
              onClick={toggleVideo}
              className="absolute bottom-8 left-8 text-white hover:bg-white/20 rounded-full"
          >
            {isPlaying ? <Pause className="h-6 w-6" /> : <Play className="h-6 w-6" />}
          </Button>

          {/* Scroll Indicator */}
          <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 flex flex-col items-center space-y-2 animate-bounce">
            <span className="text-white text-sm font-medium">Scroll to explore</span>
            <Button
                variant="ghost"
                size="icon"
                onClick={scrollToNext}
                className="text-white hover:bg-white/20 rounded-full"
            >
              <ChevronDown className="h-6 w-6" />
            </Button>
          </div>
        </div>
      </section>
  );
}