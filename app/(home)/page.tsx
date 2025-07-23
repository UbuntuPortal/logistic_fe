import HeroSection from "@/components/home/HeroSection";
import InfoCards from "@/components/home/InfoCards";
import BannerSection from "@/components/home/BannerSection";
import IntroductionSection from "@/components/home/IntroductionSection";
import ServicesSection from "@/components/home/ServicesSection";
import CompanyBanner from "@/components/home/CompanyBanner";
import FeatureNews from "@/components/home/FeatureNews";

export default function Home() {
  return (
      <div className="min-h-screen">
        <HeroSection />
        <InfoCards />
        <BannerSection />
        <IntroductionSection />
        <ServicesSection />
        <CompanyBanner />
        <FeatureNews />
      </div>
  );
}