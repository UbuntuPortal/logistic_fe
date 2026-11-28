import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  Container,
  Navigation,
  Shield,
  Truck,
  Warehouse,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function ServicesSection() {
  const mainServices = [
    {
      title: "Container Shipping",
      description:
        "Comprehensive ocean freight solutions with full visibility from port to port across Africa's shipping routes.",
      image: "/container.png",
      icon: Container,
      href: "/services/container",
      features: [
        "LCL & FCL Services",
        "Port-to-Port Delivery",
        "Customs Clearance",
      ],
    },
    {
      title: "Warehousing Solutions",
      description:
        "Modern distribution centers strategically located across East Africa for optimal inventory management.",
      image: "/ware.png",
      icon: Warehouse,
      href: "/services/warehouse",
      features: [
        "Distribution Centers",
        "Inventory Management",
        "Cross-Docking",
      ],
    },
    {
      title: "Freight Transport",
      description:
        "Reliable road freight services connecting major commercial hubs across the African continent.",
      image: "/truck.png",
      icon: Truck,
      href: "/services/freight",
      features: [
        "Road Transport",
        "Last-Mile Delivery",
        "Multi-Modal Solutions",
      ],
    },
  ];

  const valueProps = [
    {
      icon: BarChart3,
      title: "Optimise your supply chain costs",
      description:
        "Take control of your margins with clear visibility over costs at every step of your supply chain. We help you optimise rates, routes, and transport modes.",
    },
    {
      icon: Navigation,
      title: "Streamline working capital",
      description:
        "Order the right volumes at the right time with reliable forecasting and agile inventory management across African markets.",
    },
    {
      icon: Shield,
      title: "Maximise revenue and service",
      description:
        "Eliminate stock outs and prioritise key products to enhance revenue. We help you adapt to changing African market conditions.",
    },
  ];

  return (
    <section className="bg-background py-20">
      <div className="mx-auto max-w-7xl px-4">
        {/* Section Header */}
        <div className="mx-auto mb-16 max-w-3xl text-center">
          <h2 className="mb-6 text-4xl font-bold text-foreground md:text-5xl">
            Bespoke{" "}
            <span className="bg-gradient-to-r from-primary to-primary/80 bg-clip-text text-transparent">
              freight solutions
            </span>
          </h2>
          <p className="text-xl leading-relaxed text-muted-foreground">
            Expect more from your freight forwarder. Our logistics experts act
            as an extension of your team to provide solutions that keep you
            ahead of the competition.
          </p>
        </div>

        {/* Main Services Cards */}
        <div className="mb-20 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {mainServices.map((service, index) => (
            <Card
              key={index}
              className="group transform overflow-hidden border shadow-lg transition-all duration-500 hover:-translate-y-2 hover:shadow-2xl"
            >
              <div className="relative h-48 overflow-hidden">
                <Image
                  src={service.image}
                  alt={service.title}
                  fill
                  className="object-cover transition-transform duration-700 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                <Badge
                  variant="secondary"
                  className="absolute left-4 top-4 border-0 bg-white/20 text-white backdrop-blur-sm hover:bg-white/30"
                >
                  <service.icon className="mr-2 h-4 w-4" />
                  Service
                </Badge>
              </div>

              <CardContent className="p-8">
                <h3 className="mb-3 text-xl font-bold text-foreground transition-colors group-hover:text-primary">
                  {service.title}
                </h3>
                <p className="mb-6 leading-relaxed text-muted-foreground">
                  {service.description}
                </p>

                <div className="mb-6 space-y-2">
                  {service.features.map((feature, idx) => (
                    <div
                      key={idx}
                      className="flex items-center text-sm text-muted-foreground"
                    >
                      <div className="mr-3 h-1 w-1 rounded-full bg-primary"></div>
                      {feature}
                    </div>
                  ))}
                </div>

                <Link
                  href={service.href}
                  className="group/link inline-flex items-center font-semibold text-primary hover:text-primary/80"
                >
                  Learn more
                  <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover/link:translate-x-1" />
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Value Propositions */}
        <Card className="border bg-gradient-to-br from-muted/50 to-background shadow-lg">
          <CardContent className="p-12">
            <div className="mb-12 text-center">
              <h3 className="mb-4 text-3xl font-bold text-foreground">
                Why choose Ubuntu Logistics?
              </h3>
              <p className="text-lg text-muted-foreground">
                Transform your supply chain with our comprehensive solutions
              </p>
            </div>

            <div className="grid gap-8 md:grid-cols-3">
              {valueProps.map((prop, index) => (
                <div key={index} className="group text-center">
                  <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary p-4 transition-transform duration-300 group-hover:scale-110">
                    <prop.icon className="h-8 w-8 text-primary-foreground" />
                  </div>
                  <h4 className="mb-4 text-xl font-bold text-foreground">
                    {prop.title}
                  </h4>
                  <p className="leading-relaxed text-muted-foreground">
                    {prop.description}
                  </p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* CTA Section */}
        <div className="mt-16 text-center">
          <p className="mb-8 text-lg text-muted-foreground">
            Ready to optimise your African supply chain?
          </p>
          <div className="flex flex-col justify-center gap-4 sm:flex-row">
            <Button
              size="lg"
              className="transform rounded-full px-8 py-4 font-semibold shadow-lg transition-all duration-300 hover:scale-105 hover:shadow-xl"
            >
              Uncover our freight solutions
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
            <Button
              variant="outline"
              size="lg"
              className="rounded-full px-8 py-4 font-semibold transition-all duration-300"
            >
              Request Custom Quote
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
