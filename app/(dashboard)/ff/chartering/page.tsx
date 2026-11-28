import { Ship } from "lucide-react";
import Image from "next/image";
import { ComingSoonOverlay } from "@/components/coming-soon-overlay";

export default function CharteringPage() {
  return (
    <div className="relative h-[90vh] overflow-hidden bg-gray-50">
      <div className="absolute inset-0 z-0">
        <Image
          src="/chartering.webp"
          alt="Chartering Background"
          fill
          sizes="100vw"
          className="object-cover blur-sm filter"
        />
        <div className="absolute inset-0 bg-black/10" />
      </div>

      <ComingSoonOverlay
        title="Chartering"
        description="We are working hard to bring you comprehensive vessel chartering services. This feature will allow you to search, compare, and book vessels."
        icon={Ship}
        colorScheme="blue"
      />
    </div>
  );
}
