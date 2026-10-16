"use client";

import { useState, useRef } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  BarChart3,
  Container,
  Navigation,
  Shield,
  Truck,
  Warehouse,
} from "lucide-react";
import { motion, AnimatePresence, easeOut } from "framer-motion";
import type { LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

type Service = {
  title: string;
  description: string;
  image: string;
  icon: LucideIcon;
  href: string;
  features: string[];
};

export default function ServicesSection() {
  const router = useRouter();
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const mainServices: Service[] = [
    {
      title: "Container Shipping",
      description:
        "Ocean freight with end-to-end visibility and flexible FCL / LCL options for African trade lanes.",
      image: "/container.png",
      icon: Container,
      href: "/register",
      features: [
        "LCL & FCL Options",
        "Port-to-Port Visibility",
        "Customs Clearance",
      ],
    },
    {
      title: "Warehousing & Distribution",
      description:
        "Distributed DCs and smart inventory strategies to reduce lead times and working capital.",
      image: "/ware.png",
      icon: Warehouse,
      href: "/register",
      features: ["Inventory Management", "Cross-Docking", "Pick & Pack"],
    },
    {
      title: "Road & Freight Transport",
      description:
        "Reliable inland transport and last-mile delivery connecting major economic hubs across Africa.",
      image: "/truck.png",
      icon: Truck,
      href: "/register",
      features: [
        "Last-Mile Delivery",
        "Multi-Modal Routing",
        "Real-time Tracking",
      ],
    },
  ];

  const valueProps = [
    {
      icon: BarChart3,
      title: "Reduce supply chain costs",
      description:
        "Actionable insights to reduce freight spend and optimise routes across the continent.",
    },
    {
      icon: Navigation,
      title: "Improve cashflow & inventory",
      description:
        "Smarter forecasting and inventory orchestration to free up working capital.",
    },
    {
      icon: Shield,
      title: "Reliable, compliant operations",
      description:
        "Local compliance, secure handling and SLAs that protect your brand and revenue.",
    },
  ];

  // Framer Motion variants
  const list = {
    visible: { transition: { staggerChildren: 0.08, delayChildren: 0.06 } },
  };
  const item = {
    hidden: { opacity: 0, y: 28 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.45, ease: easeOut },
    },
  };

  const toggle = (i: number) => {
    setOpenIndex(prev => (prev === i ? null : i));
    // move into view on open
    if (containerRef.current) {
      setTimeout(() => {
        const el = containerRef.current!.querySelector(`#service-${i}`);
        if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 200);
    }
  };

  return (
    <section className="bg-background py-24">
      <div className="mx-auto max-w-7xl px-6">
        {/* Header */}
        <motion.header
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 1 }}
          className="mx-auto max-w-3xl text-center"
        >
          <Badge
            variant="secondary"
            className="mx-auto mb-6 inline-flex items-center gap-2 border border-primary/20 bg-primary/10 text-primary"
          >
            Tailored logistics for Africa
          </Badge>

          <h2 className="mb-4 text-4xl font-extrabold leading-tight md:text-5xl">
            Bespoke{" "}
            <span className="bg-gradient-to-r from-primary to-primary/80 bg-clip-text text-transparent">
              freight solutions
            </span>{" "}
            that move your business forward
          </h2>

          <p className="mx-auto max-w-2xl text-lg text-muted-foreground">
            We build supply chains for African growth — combining technology,
            local know-how and global standards.
          </p>
        </motion.header>

        {/* Services Grid */}
        <motion.div
          ref={containerRef}
          className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3"
          variants={list}
          initial="hidden"
          whileInView="visible"
          transition={{ duration: 1 }}
          viewport={{ once: true }}
        >
          {mainServices.map((s, i) => {
            const Icon = s.icon;
            const isOpen = openIndex === i;
            return (
              <motion.article
                id={`service-${i}`}
                key={s.title}
                variants={item}
                className="relative"
              >
                <Card
                  className={`duration-400 group transform overflow-hidden border-0 shadow-lg transition-all ${isOpen ? "shadow-2xl ring-2 ring-primary/40" : "hover:-translate-y-2 hover:shadow-2xl"} `}
                >
                  {/* top image with overlay */}
                  <div className="relative h-48 w-full">
                    <Image
                      src={s.image}
                      alt={s.title}
                      fill
                      sizes="(min-width:1024px) 33vw, (min-width:768px) 50vw, 100vw"
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                    <div className="absolute left-4 top-4 flex items-center gap-3">
                      <div
                        className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/10 ring-1 ring-white/10 backdrop-blur"
                        aria-hidden
                      >
                        <Icon className="h-5 w-5 text-white" />
                      </div>
                      <Badge
                        variant="secondary"
                        className="border-0 bg-white/10 text-white"
                      >
                        Service
                      </Badge>
                    </div>
                  </div>

                  <CardContent className="p-6">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h3 className="text-lg font-semibold text-foreground">
                          {s.title}
                        </h3>
                        <p className="mt-2 text-sm text-muted-foreground">
                          {s.description}
                        </p>
                      </div>

                      {/* quick action */}
                      <div className="flex flex-col items-end gap-3">
                        <Button
                          aria-expanded={isOpen}
                          aria-controls={`details-${i}`}
                          onClick={() => toggle(i)}
                          size="sm"
                          className="rounded-full px-4 py-2 shadow-sm"
                        >
                          {isOpen ? "Close" : "Explore"}
                        </Button>

                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => router.push(s.href)}
                          className="rounded-full px-3 py-2"
                        >
                          Book
                          <ArrowRight className="ml-2 h-4 w-4" />
                        </Button>
                      </div>
                    </div>

                    {/* Expandable details */}
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          id={`details-${i}`}
                          key={`details-${i}`}
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.35, ease: "easeInOut" }}
                          className="mt-6 overflow-hidden"
                        >
                          <div className="mb-4 grid gap-2">
                            {s.features.map((f, idx) => (
                              <div
                                key={idx}
                                className="flex items-center gap-3 rounded-md bg-muted/10 p-3 text-sm"
                              >
                                <span className="inline-flex h-2 w-2 flex-shrink-0 rounded-full bg-primary" />
                                <span className="text-muted-foreground">
                                  {f}
                                </span>
                              </div>
                            ))}
                          </div>

                          <div className="flex flex-wrap items-center gap-3">
                            <Button
                              onClick={() => router.push(`${s.href}#quote`)}
                              size="sm"
                              className="rounded-full px-4"
                            >
                              Request Quote
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() =>
                                window.scrollTo({
                                  top: window.innerHeight,
                                  behavior: "smooth",
                                })
                              }
                            >
                              Learn about our process
                            </Button>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </CardContent>
                </Card>
              </motion.article>
            );
          })}
        </motion.div>

        {/* Value Propositions */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mt-12 grid gap-6 md:grid-cols-3"
        >
          {valueProps.map(v => {
            const Icon = v.icon;
            return (
              <motion.div
                key={v.title}
                whileHover={{ y: -6 }}
                className="rounded-2xl bg-gradient-to-br from-muted/20 to-background p-6 shadow"
              >
                <div className="flex items-center gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary p-3 text-white">
                    <Icon className="h-6 w-6" />
                  </div>
                  <div>
                    <h4 className="text-lg font-semibold">{v.title}</h4>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {v.description}
                    </p>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </motion.section>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mt-12 rounded-2xl bg-gradient-to-r from-primary/10 via-primary/5 to-background p-8 text-center shadow-lg"
        >
          <h3 className="mb-3 text-2xl font-bold">
            Ready to optimise your African supply chain?
          </h3>
          <p className="mb-6 text-muted-foreground">
            Book a consult or request a tailored quote — we’ll partner with you
            end-to-end.
          </p>

          <div className="mx-auto flex max-w-md flex-col items-center justify-center gap-4 sm:gap-6 md:flex-row">
            <Button
              size="lg"
              onClick={() => router.push("/register")}
              className="rounded-full px-4"
            >
              Get started
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>

            <Button
              variant="outline"
              size="lg"
              onClick={() => router.push("/contacts")}
              className="rounded-full px-4"
            >
              Request bespoke quote
            </Button>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
