"use client";

import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ArrowRight, Award, Users, Globe, TrendingUp } from "lucide-react";
import { motion } from "framer-motion";

export default function IntroductionSection() {
  const achievements = [
    {
      icon: Award,
      value: "15+",
      label: "Years Experience",
      description: "Proven track record across African markets",
    },
    {
      icon: Users,
      value: "500+",
      label: "Happy Clients",
      description: "Businesses trusting our solutions",
    },
    {
      icon: Globe,
      value: "15+",
      label: "Countries",
      description: "Connected across Africa",
    },
    {
      icon: TrendingUp,
      value: "99.9%",
      label: "Reliability",
      description: "On-time delivery performance",
    },
  ];

  const benefits = [
    {
      title: "Personalised Solutions",
      description: "Tailored to African market needs",
    },
    {
      title: "Technology-Driven",
      description: "AI-powered logistics platform",
    },
    {
      title: "Local Expertise",
      description: "Deep understanding of African logistics",
    },
    {
      title: "Global Standards",
      description: "International quality and reliability",
    },
  ];

  // Framer motion variants
  const fadeUp = {
    initial: { opacity: 0, y: 40 },
    animate: { opacity: 1, y: 0 },
  };

  const staggerContainer = {
    animate: {
      transition: {
        staggerChildren: 0.15,
      },
    },
  };

  return (
    <section className="bg-background py-24">
      <div className="mx-auto max-w-7xl px-4">
        {/* Main Section */}
        <motion.div
          className="mb-20 grid items-center gap-16 lg:grid-cols-2"
          variants={staggerContainer}
          initial="initial"
          whileInView="animate"
          viewport={{ once: true }}
          transition={{ duration: 0.3 }}
        >
          {/* IMAGE SIDE */}
          <motion.div
            variants={fadeUp}
            className="relative"
            initial={{ opacity: 0, y: 50 }}
            whileInView={{
              opacity: 1,
              y: 0,
              transition: { duration: 0.6 },
            }}
            viewport={{ once: true }}
          >
            <motion.div
              animate={{ y: [0, -10, 0] }}
              transition={{ repeat: Infinity, duration: 5, ease: "easeInOut" }}
            >
              <Card className="overflow-hidden rounded-3xl border-0 shadow-2xl">
                <div className="relative">
                  <Image
                    src="/HeroImage.webp"
                    alt="Ubuntu Logistics Team"
                    width={600}
                    height={800}
                    className="h-auto w-full object-cover"
                    priority
                  />

                  {/* Overlay Card */}
                  <Card className="absolute bottom-6 left-6 right-6 border bg-background/90 shadow-xl backdrop-blur-md">
                    <CardContent className="p-6 text-center">
                      <div className="text-sm text-muted-foreground">
                        Trusted by businesses across
                      </div>
                      <div className="text-lg font-bold">
                        15+ African Countries
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </Card>
            </motion.div>
          </motion.div>
          {/* TEXT SIDE */}
          <motion.div variants={fadeUp} className="space-y-10">
            {/* Badge + Heading */}
            <motion.div variants={fadeUp} className="space-y-6">
              <Badge
                variant="secondary"
                className="inline-flex items-center gap-2 border border-primary/20 bg-primary/10 text-primary"
              >
                <div className="h-2 w-2 animate-pulse rounded-full bg-primary" />
                Ubuntu Logistics – Ubuntu Africa Group
              </Badge>

              <h2 className="text-4xl font-bold leading-tight text-foreground md:text-5xl">
                Ubuntu Logistics is a{" "}
                <span className="bg-gradient-to-r from-primary to-primary/80 bg-clip-text text-transparent">
                  global digital
                </span>{" "}
                freight forwarder
              </h2>

              <Separator className="h-1 w-20 bg-primary" />
            </motion.div>

            {/* Paragraphs */}
            <motion.div
              variants={fadeUp}
              className="space-y-6 text-lg text-muted-foreground"
            >
              <p>
                Ubuntu Logistics empowers businesses across Africa to turn their
                supply chain into a competitive advantage. As part of the
                Indo-Trans Logistics Corporation, we merge global expertise with
                true local understanding.
              </p>
              <p>
                Our personalised and technology-driven solutions enable smarter
                decisions for African supply chain operations.
              </p>
            </motion.div>

            {/* Benefit Cards */}
            <motion.div
              variants={staggerContainer}
              className="grid gap-4 sm:grid-cols-2"
            >
              {benefits.map((benefit, index) => (
                <motion.div key={index} variants={fadeUp}>
                  <Card className="rounded-xl border-0 shadow-sm transition-all hover:shadow-md">
                    <CardContent className="p-5">
                      <div className="flex items-start gap-3">
                        <div className="mt-2 h-2 w-2 rounded-full bg-primary" />
                        <div>
                          <div className="font-semibold text-foreground">
                            {benefit.title}
                          </div>
                          <div className="text-sm text-muted-foreground">
                            {benefit.description}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </motion.div>

            {/* Button */}
            <motion.div variants={fadeUp}>
              <Link href="https://ubuntuafrica.tech" target="_blank">
                <Button
                  size="lg"
                  className="rounded-full px-8 py-4 font-semibold shadow-lg transition-transform hover:scale-105"
                >
                  Learn more about us
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
            </motion.div>
          </motion.div>
        </motion.div>

        {/* ACHIEVEMENTS GRID */}
        <motion.div
          variants={fadeUp}
          initial="initial"
          whileInView="animate"
          viewport={{ once: true }}
        >
          <Card className="rounded-2xl border bg-gradient-to-br from-muted/40 to-background shadow-lg">
            <CardContent className="p-12">
              <div className="mb-12 text-center">
                <h3 className="mb-4 text-3xl font-bold text-foreground">
                  Our Impact Across Africa
                </h3>
                <p className="text-lg text-muted-foreground">
                  Building stronger supply chains with measurable results
                </p>
              </div>

              <motion.div
                className="grid grid-cols-2 gap-8 lg:grid-cols-4"
                variants={staggerContainer}
              >
                {achievements.map((achievement, index) => (
                  <motion.div
                    key={index}
                    variants={fadeUp}
                    className="group text-center"
                  >
                    <motion.div
                      className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary p-4"
                      whileHover={{ scale: 1.1 }}
                    >
                      <achievement.icon className="h-8 w-8 text-primary-foreground" />
                    </motion.div>

                    <div className="text-3xl font-bold">
                      {achievement.value}
                    </div>
                    <div className="font-semibold">{achievement.label}</div>
                    <div className="text-sm text-muted-foreground">
                      {achievement.description}
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </section>
  );
}
