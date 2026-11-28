"use client";

import { useState } from "react";
import Image from "next/image";
import { ChevronRight, ChevronLeft, Leaf } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

import { motion, AnimatePresence } from "framer-motion";
import { useInView, easeOut, easeInOut } from "framer-motion";
import { useRef } from "react";

export default function NewsSection() {
  const [activeTestimonial, setActiveTestimonial] = useState(0);
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, amount: 0.3 });

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2,
        duration: 0.8,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.6,
        ease: easeOut,
      },
    },
  };

  const cardVariants = {
    hidden: { opacity: 0, scale: 0.9 },
    visible: {
      opacity: 1,
      scale: 1,
      transition: {
        duration: 0.5,
        ease: easeOut,
      },
    },
    hover: {
      scale: 1.02,
      y: -5,
      transition: {
        duration: 0.3,
        ease: easeInOut,
      },
    },
  };

  const testimonialVariants = {
    enter: (direction: number) => ({
      x: direction > 0 ? 50 : -50,
      opacity: 0,
      scale: 0.95,
    }),
    center: {
      x: 0,
      opacity: 1,
      scale: 1,
      transition: {
        duration: 0.5,
        ease: easeOut,
      },
    },
    exit: (direction: number) => ({
      x: direction > 0 ? -50 : 50,
      opacity: 0,
      scale: 0.95,
      transition: {
        duration: 0.3,
      },
    }),
  };

  const testimonials = [
    {
      name: "Sarah Okonkwo",
      title: "Head of Supply Chain",
      company: "AfricaTrade Solutions",
      content:
        "Ubuntu Logistics transformed our operations with their digital platform. We've seen a 30% reduction in costs and significant improvements in delivery times across East Africa.",
      logo: "/placeholder.svg",
    },
    {
      name: "Michael Banda",
      title: "Operations Director",
      company: "Continental Goods Ltd",
      content:
        "Their team understands African logistics complexities and provides solutions that actually work. The visibility and control we now have is unprecedented.",
      logo: "/placeholder.svg",
    },
  ];

  const [[page, direction], setPage] = useState([0, 0]);

  const paginate = (newDirection: number) => {
    setPage([page + newDirection, newDirection]);
    setActiveTestimonial(
      prev => (prev + newDirection + testimonials.length) % testimonials.length
    );
  };

  const nextTestimonial = () => paginate(1);
  const prevTestimonial = () => paginate(-1);

  return (
    <div className="bg-background" ref={ref}>
      {/* Sustainability Section */}
      <motion.section
        className="bg-primary/40 py-16"
        initial="hidden"
        animate={isInView ? "visible" : "hidden"}
        variants={containerVariants}
      >
        <div className="mx-auto max-w-7xl px-4">
          <motion.div
            className="grid items-center gap-16 lg:grid-cols-2"
            variants={containerVariants}
          >
            <motion.div className="space-y-8" variants={itemVariants}>
              <motion.div className="space-y-4" variants={itemVariants}>
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  transition={{ duration: 0.3 }}
                >
                  <Badge
                    variant="secondary"
                    className="inline-flex items-center gap-2 border border-primary bg-white text-primary hover:bg-primary/60 dark:border-primary/60 dark:bg-primary/60 dark:text-primary"
                  >
                    <motion.div
                      animate={{ rotate: [0, 10, 0] }}
                      transition={{ duration: 2, repeat: Infinity }}
                    >
                      <Leaf className="h-4 w-4" />
                    </motion.div>
                    Sustainable Logistics
                  </Badge>
                </motion.div>

                <h2 className="text-4xl font-bold leading-tight text-foreground">
                  Ship towards a more{" "}
                  <motion.span
                    className="bg-white bg-clip-text text-transparent"
                    animate={{
                      backgroundPosition: ["0% 50%", "100% 50%", "0% 50%"],
                    }}
                    transition={{
                      duration: 5,
                      repeat: Infinity,
                      ease: "linear",
                    }}
                    style={{
                      backgroundSize: "200% 100%",
                    }}
                  >
                    sustainable future
                  </motion.span>
                </h2>

                <motion.div
                  className="h-1 w-20 rounded-full bg-primary bg-gradient-to-r"
                  initial={{ width: 0 }}
                  animate={{ width: 80 }}
                  transition={{ delay: 0.5, duration: 0.8 }}
                />
              </motion.div>

              <motion.p
                className="text-xl leading-relaxed text-muted-foreground"
                variants={itemVariants}
              >
                Our comprehensive sustainability tools help you track, reduce
                and offset Scope 3 supply chain emissions, using accredited data
                to build strategies that create tangible benefits for the
                environment and your business.
              </motion.p>

              <motion.div
                className="grid gap-6 sm:grid-cols-2"
                variants={containerVariants}
              >
                <motion.div variants={cardVariants} whileHover="hover">
                  <Card className="overflow-hidden border bg-background shadow-lg">
                    <CardContent className="relative p-6 text-center">
                      <motion.div
                        className="absolute inset-0 bg-gradient-to-br from-green-500/5 to-emerald-600/5"
                        whileHover={{ opacity: 0.1 }}
                        transition={{ duration: 0.3 }}
                      />
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{
                          delay: 0.7,
                          type: "spring",
                          stiffness: 200,
                        }}
                        className="mb-2 text-3xl font-bold text-primary"
                      >
                        25%
                      </motion.div>
                      <div className="relative z-10 text-muted-foreground">
                        Average emission reduction
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>

                <motion.div variants={cardVariants} whileHover="hover">
                  <Card className="overflow-hidden border bg-background shadow-lg">
                    <CardContent className="relative p-6 text-center">
                      <motion.div
                        className="absolute inset-0 bg-gradient-to-br from-green-500/5 to-emerald-600/5"
                        whileHover={{ opacity: 0.1 }}
                        transition={{ duration: 0.3 }}
                      />
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{
                          delay: 0.9,
                          type: "spring",
                          stiffness: 200,
                        }}
                        className="mb-2 text-3xl font-bold text-primary"
                      >
                        100%
                      </motion.div>
                      <div className="relative z-10 text-muted-foreground">
                        Carbon offset programs
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              </motion.div>
            </motion.div>

            <motion.div className="relative" variants={itemVariants}>
              <motion.div variants={cardVariants} whileHover="hover">
                <Card className="relative overflow-hidden border-0 bg-gradient-to-br from-primary to-secondary shadow-2xl">
                  <motion.div
                    className="absolute inset-0 bg-gradient-to-br from-primary/20 to-secondary/20"
                    animate={{
                      opacity: [0.3, 0.6, 0.3],
                    }}
                    transition={{
                      duration: 4,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                  />
                  <CardContent className="relative z-10 p-8">
                    <motion.div
                      whileHover={{ scale: 1.05 }}
                      transition={{ duration: 0.5 }}
                    >
                      <Image
                        src="/HeroImage.webp"
                        alt="Sustainable Logistics"
                        width={500}
                        height={400}
                        className="h-auto w-full rounded-2xl object-cover shadow-lg"
                      />
                    </motion.div>
                  </CardContent>
                </Card>
              </motion.div>

              {/* Floating eco badge */}
              <motion.div
                className="absolute -right-4 -top-4"
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ delay: 1, type: "spring", stiffness: 200 }}
              >
                <Badge className="rounded-full bg-primary px-4 py-2 text-white shadow-lg">
                  🌱 Eco Certified
                </Badge>
              </motion.div>
            </motion.div>
          </motion.div>
        </div>
      </motion.section>

      {/* Testimonials Section */}
      <motion.section
        className="bg-background py-20"
        initial="hidden"
        animate={isInView ? "visible" : "hidden"}
        variants={containerVariants}
      >
        <div className="mx-auto max-w-4xl px-4">
          <motion.div className="mb-16 text-center" variants={itemVariants}>
            <h2 className="mb-4 text-4xl font-bold text-foreground">
              Trusted by businesses{" "}
              <motion.span
                className="bg-gradient-to-r from-primary to-primary/80 bg-clip-text text-transparent"
                animate={{
                  backgroundPosition: ["0% 50%", "100% 50%", "0% 50%"],
                }}
                transition={{
                  duration: 5,
                  repeat: Infinity,
                  ease: "linear",
                }}
                style={{
                  backgroundSize: "200% 100%",
                }}
              >
                across Africa
              </motion.span>
            </h2>
            <p className="text-xl text-muted-foreground">
              See how we&apos;re helping companies optimize their supply chains
            </p>
          </motion.div>

          <motion.div className="relative" variants={itemVariants}>
            <Card className="overflow-hidden border bg-gradient-to-br from-muted/50 to-background shadow-xl">
              <CardContent className="relative space-y-8 p-12 text-center">
                <motion.div
                  className="absolute left-0 top-0 h-1 w-full bg-gradient-to-r from-primary to-primary/50"
                  initial={{ width: 0 }}
                  animate={{ width: "100%" }}
                  transition={{ duration: 1, delay: 0.5 }}
                />

                <AnimatePresence mode="popLayout" custom={direction}>
                  <motion.div
                    key={page}
                    custom={direction}
                    variants={testimonialVariants}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    className="space-y-8"
                  >
                    <blockquote className="text-2xl font-medium leading-relaxed text-foreground">
                      `&quot;{testimonials[activeTestimonial].content}&quot;
                    </blockquote>

                    <motion.div
                      className="flex items-center justify-center gap-6"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.2 }}
                    >
                      <motion.div
                        className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10"
                        whileHover={{ scale: 1.1 }}
                        transition={{ duration: 0.3 }}
                      >
                        <motion.span
                          className="text-2xl font-bold text-primary"
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          transition={{ type: "spring", stiffness: 300 }}
                        >
                          {testimonials[activeTestimonial].name.charAt(0)}
                        </motion.span>
                      </motion.div>
                      <div className="text-left">
                        <motion.div
                          className="text-lg font-bold text-foreground"
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 0.3 }}
                        >
                          {testimonials[activeTestimonial].name}
                        </motion.div>
                        <motion.div
                          className="font-semibold text-primary"
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 0.4 }}
                        >
                          {testimonials[activeTestimonial].title}
                        </motion.div>
                        <motion.div
                          className="text-muted-foreground"
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 0.5 }}
                        >
                          {testimonials[activeTestimonial].company}
                        </motion.div>
                      </div>
                    </motion.div>
                  </motion.div>
                </AnimatePresence>
              </CardContent>
            </Card>

            {/* Navigation Buttons */}
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.7 }}
            >
              <Button
                variant="outline"
                size="icon"
                onClick={prevTestimonial}
                className="absolute left-4 top-1/2 -translate-y-1/2 rounded-full border bg-background shadow-lg hover:border-primary hover:bg-primary/10"
              >
                <ChevronLeft className="h-5 w-5" />
              </Button>

              <Button
                variant="outline"
                size="icon"
                onClick={nextTestimonial}
                className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full border bg-background shadow-lg hover:border-primary hover:bg-primary/10"
              >
                <ChevronRight className="h-5 w-5" />
              </Button>
            </motion.div>
          </motion.div>

          {/* Pagination Dots */}
          <motion.div
            className="mt-8 flex items-center justify-center gap-3"
            variants={itemVariants}
          >
            {testimonials.map((_, index) => (
              <motion.button
                type="button"
                key={index}
                onClick={() => {
                  const newDirection = index > activeTestimonial ? 1 : -1;
                  setPage([index, newDirection]);
                  setActiveTestimonial(index);
                }}
                className={`h-3 rounded-full transition-all duration-300 ${
                  activeTestimonial === index
                    ? "w-8 scale-125 bg-primary"
                    : "w-3 bg-muted-foreground/30 hover:bg-muted-foreground/50"
                }`}
                whileHover={{ scale: 1.2 }}
                whileTap={{ scale: 0.9 }}
              />
            ))}
          </motion.div>
        </div>
      </motion.section>
    </div>
  );
}
