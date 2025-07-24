import Image from "next/image";
import Link from "next/link";
import {ArrowRight, BarChart3, Container, Navigation, Shield, Truck, Warehouse} from "lucide-react";
import {Button} from "@/components/ui/button";
import {Card, CardContent} from "@/components/ui/card";
import {Badge} from "@/components/ui/badge";

export default function ServicesSection() {
  const mainServices = [
    {
      title: "Container Shipping",
      description: "Comprehensive ocean freight solutions with full visibility from port to port across Africa's shipping routes.",
      image: "/container.png",
      icon: Container,
      href: "/services/container",
      features: ["LCL & FCL Services", "Port-to-Port Delivery", "Customs Clearance"]
    },
    {
      title: "Warehousing Solutions",
      description: "Modern distribution centers strategically located across East Africa for optimal inventory management.",
      image: "/ware.png",
      icon: Warehouse,
      href: "/services/warehouse",
      features: ["Distribution Centers", "Inventory Management", "Cross-Docking"]
    },
    {
      title: "Freight Transport",
      description: "Reliable road freight services connecting major commercial hubs across the African continent.",
      image: "/truck.png",
      icon: Truck,
      href: "/services/freight",
      features: ["Road Transport", "Last-Mile Delivery", "Multi-Modal Solutions"]
    }
  ];

  const valueProps = [
    {
      icon: BarChart3,
      title: "Optimise your supply chain costs",
      description: "Take control of your margins with clear visibility over costs at every step of your supply chain. We help you optimise rates, routes, and transport modes."
    },
    {
      icon: Navigation,
      title: "Streamline working capital",
      description: "Order the right volumes at the right time with reliable forecasting and agile inventory management across African markets."
    },
    {
      icon: Shield,
      title: "Maximise revenue and service",
      description: "Eliminate stock outs and prioritise key products to enhance revenue. We help you adapt to changing African market conditions."
    }
  ];

  return (
      <section className="py-20 bg-background">
        <div className="max-w-7xl mx-auto px-4">
          {/* Section Header */}
          <div className="text-center mb-16 max-w-3xl mx-auto">
            <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
              Bespoke{" "}
              <span className="bg-gradient-to-r from-primary to-primary/80 bg-clip-text text-transparent">
              freight solutions
            </span>
            </h2>
            <p className="text-xl text-muted-foreground leading-relaxed">
              Expect more from your freight forwarder. Our logistics experts act as an extension
              of your team to provide solutions that keep you ahead of the competition.
            </p>
          </div>

          {/* Main Services Cards */}
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-20">
            {mainServices.map((service, index) => (
                <Card key={index} className="group overflow-hidden border shadow-lg hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2">
                  <div className="relative h-48 overflow-hidden">
                    <Image
                        src={service.image}
                        alt={service.title}
                        fill
                        className="object-cover group-hover:scale-110 transition-transform duration-700"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                    <Badge variant="secondary" className="absolute top-4 left-4 bg-white/20 backdrop-blur-sm border-0 text-white hover:bg-white/30">
                      <service.icon className="h-4 w-4 mr-2" />
                      Service
                    </Badge>
                  </div>

                  <CardContent className="p-8">
                    <h3 className="text-xl font-bold text-foreground mb-3 group-hover:text-primary transition-colors">
                      {service.title}
                    </h3>
                    <p className="text-muted-foreground mb-6 leading-relaxed">
                      {service.description}
                    </p>

                    <div className="space-y-2 mb-6">
                      {service.features.map((feature, idx) => (
                          <div key={idx} className="flex items-center text-sm text-muted-foreground">
                            <div className="w-1 h-1 bg-primary rounded-full mr-3"></div>
                            {feature}
                          </div>
                      ))}
                    </div>

                    <Link
                        href={service.href}
                        className="inline-flex items-center text-primary hover:text-primary/80 font-semibold group/link"
                    >
                      Learn more
                      <ArrowRight className="ml-2 h-4 w-4 group-hover/link:translate-x-1 transition-transform" />
                    </Link>
                  </CardContent>
                </Card>
            ))}
          </div>

          {/* Value Propositions */}
          <Card className="bg-gradient-to-br from-muted/50 to-background border shadow-lg">
            <CardContent className="p-12">
              <div className="text-center mb-12">
                <h3 className="text-3xl font-bold text-foreground mb-4">
                  Why choose Ubuntu Logistics?
                </h3>
                <p className="text-lg text-muted-foreground">
                  Transform your supply chain with our comprehensive solutions
                </p>
              </div>

              <div className="grid md:grid-cols-3 gap-8">
                {valueProps.map((prop, index) => (
                    <div key={index} className="text-center group">
                      <div className="bg-primary p-4 rounded-2xl w-16 h-16 mx-auto mb-6 group-hover:scale-110 transition-transform duration-300 flex items-center justify-center">
                        <prop.icon className="h-8 w-8 text-primary-foreground" />
                      </div>
                      <h4 className="text-xl font-bold text-foreground mb-4">
                        {prop.title}
                      </h4>
                      <p className="text-muted-foreground leading-relaxed">
                        {prop.description}
                      </p>
                    </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* CTA Section */}
          <div className="text-center mt-16">
            <p className="text-lg text-muted-foreground mb-8">
              Ready to optimise your African supply chain?
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                  size="lg"
                  className="px-8 py-4 rounded-full font-semibold shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300"
              >
                Uncover our freight solutions
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
              <Button
                  variant="outline"
                  size="lg"
                  className="px-8 py-4 rounded-full font-semibold transition-all duration-300"
              >
                Request Custom Quote
              </Button>
            </div>
          </div>
        </div>
      </section>
  );
}