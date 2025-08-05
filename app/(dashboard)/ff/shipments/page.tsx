"use client";

import { useState } from "react";
import {
  Search,
  Phone,
  MessageSquare,
  Clock,
  Package,
  CheckCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

interface TrackingStep {
  date: string;
  time: string;
  location: string;
  status: string;
  completed: boolean;
}

export default function TrackingDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const [trackingNumber, setTrackingNumber] = useState(params.id || "5878390");

  const otherTrackings = [
    { id: "5407775", status: "Awaiting Pickup" },
    { id: "2201896", status: "In Transit" },
    { id: "6886766", status: "Delivered" },
  ];

  const trackingSteps: TrackingStep[] = [
    {
      date: "Dec 10, 2023",
      time: "09:30 AM",
      location: "Shanghai, China",
      status: "Shipment picked up",
      completed: true,
    },
    {
      date: "Dec 12, 2023",
      time: "11:45 AM",
      location: "In Transit Center",
      status: "Processing at facility",
      completed: true,
    },
    {
      date: "Dec 15, 2023",
      time: "02:15 PM",
      location: "San Francisco, CA",
      status: "Out for delivery",
      completed: false,
    },
    {
      date: "Dec 17, 2023",
      time: "03:50 PM",
      location: "Destination",
      status: "Estimated delivery",
      completed: false,
    },
  ];

  return (
    <div className="container mx-auto max-w-6xl px-4 py-6">
      {/* Search Bar */}
      <div className="relative mb-8">
        <Input
          type="text"
          placeholder="Enter tracking number"
          className="w-full rounded-md py-2 pl-10 pr-4 md:w-1/3"
          value={trackingNumber}
          onChange={e => setTrackingNumber(e.target.value)}
        />
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 transform text-gray-400" />
        <Button className="absolute right-2 top-1/2 h-8 -translate-y-1/2 transform px-3 py-0">
          Track
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {/* Main Tracking Info */}
        <div className="col-span-2">
          <div className="mb-6 rounded-lg bg-white p-6 shadow-md">
            <div className="mb-6 flex items-start justify-between">
              <div>
                <div className="flex items-center">
                  <span className="mr-2 text-gray-500">#</span>
                  <span className="font-bold">{trackingNumber}</span>
                </div>
                <div className="mt-6">
                  <h2 className="text-3xl font-bold">03:50</h2>
                  <div className="mt-1 flex items-center text-sm text-gray-500">
                    <Clock className="mr-1 h-3 w-3" />
                    <span>Estimated Delivery Time</span>
                  </div>
                </div>
                <div className="mt-4 flex items-center">
                  <div className="mr-2 h-2 w-2 rounded-full bg-gray-300"></div>
                  <span className="text-sm text-gray-500">
                    FCL Express, Asia
                  </span>
                </div>
              </div>
              <div className="text-right">
                <Badge
                  variant="outline"
                  className="border-yellow-200 bg-yellow-50 text-yellow-700"
                >
                  In Transit
                </Badge>
                <div className="mt-2 text-sm text-gray-500">Dec 17, 2023</div>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-gray-100 py-4">
              <div className="flex items-center">
                <div className="mr-3 h-8 w-8 rounded-full bg-gray-200"></div>
                <span className="font-medium">Supplier XY</span>
              </div>
              <div className="flex space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="h-8 w-8 rounded-full p-0"
                >
                  <Phone className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="h-8 w-8 rounded-full p-0"
                >
                  <MessageSquare className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <Button variant="default" className="mt-4 w-full">
              Track
            </Button>
          </div>

          {/* Map */}
          <div className="mb-6 overflow-hidden rounded-lg bg-white shadow-md">
            <div className="h-64 bg-gray-200">
              <iframe
                src="https://www.google.com/maps/embed?pb=!1m28!1m12!1m3!1d6122065.651254484!2d-132.6449429078125!3d37.39460349999999!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!4m13!3e0!4m5!1s0x808f7e8a54f9d273%3A0xaa7d6d15e89d301!2sSan%20Francisco%2C%20CA!3m2!1d37.7749295!2d-122.4194155!4m5!1s0x80c2c75ddc27da13%3A0xe22fdf6f254608f4!2sLos%20Angeles%2C%20CA!3m2!1d34.0522342!2d-118.2436849!5e0!3m2!1sen!2sus!4v1715695012!5m2!1sen!2sus"
                width="100%"
                height="100%"
                style={{ border: 0 }}
                allowFullScreen={false}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              ></iframe>
            </div>
          </div>

          {/* Shipping Info and Route Details */}
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="rounded-lg bg-white p-6 shadow-md">
              <h3 className="mb-4 font-bold">Shipping Info</h3>
              <div className="grid grid-cols-3 gap-4 text-sm">
                <div>
                  <div className="mb-1 text-gray-500">Method</div>
                  <div className="font-medium">FCL Express</div>
                </div>
                <div>
                  <div className="mb-1 text-gray-500">Packages</div>
                  <div className="font-medium">1</div>
                </div>
                <div>
                  <div className="mb-1 text-gray-500">Weight</div>
                  <div className="font-medium">250.00 kg</div>
                </div>
              </div>
            </div>

            <div className="rounded-lg bg-white p-6 shadow-md">
              <h3 className="mb-4 font-bold">Driver Info</h3>
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <div className="mr-3 h-10 w-10 rounded-full bg-gray-200"></div>
                  <div>
                    <div className="font-medium">Mohammed Ali</div>
                    <div className="text-sm text-gray-500">ID #12345</div>
                  </div>
                </div>
                <div className="flex space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-8 w-8 rounded-full p-0"
                  >
                    <Phone className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-8 w-8 rounded-full p-0"
                  >
                    <MessageSquare className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Sidebar */}
        <div className="col-span-1">
          {/* Other Trackings */}
          <div className="mb-6 rounded-lg bg-white p-6 shadow-md">
            <h3 className="mb-4 font-bold">Other Trackings</h3>
            <div className="space-y-4">
              {otherTrackings.map(tracking => (
                <div
                  key={tracking.id}
                  className="flex items-center justify-between"
                >
                  <div className="flex items-center">
                    <Package className="mr-2 h-5 w-5 text-gray-400" />
                    <span className="font-medium">#{tracking.id}</span>
                  </div>
                  <Badge
                    variant="outline"
                    className={
                      tracking.status === "Delivered"
                        ? "border-green-200 bg-green-50 text-green-700"
                        : tracking.status === "In Transit"
                          ? "border-yellow-200 bg-yellow-50 text-yellow-700"
                          : "border-blue-200 bg-blue-50 text-blue-700"
                    }
                  >
                    {tracking.status}
                  </Badge>
                </div>
              ))}
            </div>
          </div>

          {/* Route Details */}
          <div className="rounded-lg bg-white p-6 shadow-md">
            <h3 className="mb-4 font-bold">Route Details</h3>
            <div className="relative">
              {trackingSteps.map((step, index) => (
                <div key={index} className="mb-8 flex last:mb-0">
                  <div className="relative mr-4">
                    <div
                      className={`flex h-6 w-6 items-center justify-center rounded-full ${
                        step.completed ? "bg-green-500" : "bg-gray-200"
                      }`}
                    >
                      {step.completed ? (
                        <CheckCircle className="h-6 w-6 text-white" />
                      ) : (
                        <div className="h-2 w-2 rounded-full bg-gray-400"></div>
                      )}
                    </div>
                    {index < trackingSteps.length - 1 && (
                      <div
                        className={`absolute left-3 top-6 h-16 w-0.5 ${
                          step.completed && trackingSteps[index + 1].completed
                            ? "bg-green-500"
                            : "bg-gray-200"
                        }`}
                      ></div>
                    )}
                  </div>
                  <div>
                    <div className="flex items-center">
                      <span className="font-medium">{step.date}</span>
                      <span className="ml-2 text-sm text-gray-500">
                        {step.time}
                      </span>
                    </div>
                    <div className="mt-1 text-sm text-gray-500">
                      {step.location}
                    </div>
                    <div className="mt-1 text-sm font-medium">
                      {step.status}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
