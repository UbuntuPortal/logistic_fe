"use client";
import { cn } from "@/lib/utils";

interface GoogleMapProps {
  className?: string;
  center?: string; // e.g., "20,0" for lat,lng
  zoom?: number;
  locations?: string[]; // Array of location names or coordinates
}

export default function GoogleMap({ className = "w-full h-[400px]" }: GoogleMapProps) {
  // Create a simple Google Maps embed URL

  return (
    <div className={cn("overflow-hidden rounded-lg", className)}>
      <iframe
        src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d31703.3216337632!2d3.3792058!3d6.5243793!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x103bf44c6d391e23%3A0x7b812b90a8e55e2!2sLagos!5e0!3m2!1sen!2sng!4v1718395641284!5m2!1sen!2sng"
        className="rounded-lg"
        width="100%"
        height="100%"
        style={{ border: 0 }}
        allowFullScreen={false}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
      ></iframe>
    </div>
  );
}
