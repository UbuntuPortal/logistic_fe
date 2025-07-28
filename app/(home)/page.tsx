import HeroSection from "@/components/home/HeroSection";
import IntroductionSection from "@/components/home/IntroductionSection";
import ServicesSection from "@/components/home/ServicesSection";
import PlatformSection from "@/components/home/PlatformSection";
import NewsSection from "@/components/home/NewsSection";

export default function Home() {
  return (
      <div className="min-h-screen">
        <HeroSection />
        <IntroductionSection />
        <ServicesSection />
        <PlatformSection />
        <NewsSection />
      </div>
  );
}