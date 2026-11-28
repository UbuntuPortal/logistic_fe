"use client";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowRight, BarChart3, Eye, Users, Zap } from "lucide-react";
import { useRouter } from "next/navigation";
import { motion, easeOut, easeInOut } from "framer-motion";
import { useInView } from "framer-motion";
import { useRef } from "react";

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

const imageCardVariants = {
  hidden: { opacity: 0, scale: 0.9 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: {
      duration: 0.8,
      ease: easeOut,
    },
  },
};

const floatingCardVariants = {
  floating: {
    y: [-10, 10, -10],
    transition: {
      duration: 4,
      repeat: Infinity,
      ease: easeInOut,
    },
  },
};

const featureIconVariants = {
  rest: { scale: 1, rotate: 0 },
  hover: {
    scale: 1.1,
    rotate: 5,
    transition: {
      duration: 0.3,
      ease: easeInOut,
    },
  },
};

const gradientVariants = {
  animate: {
    backgroundPosition: ["0% 50%", "100% 50%", "0% 50%"],
    transition: {
      duration: 5,
      repeat: Infinity,
    },
  },
};

export default function PlatformSection() {
  const router = useRouter();
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, amount: 0.3 });

  const features = [
    {
      icon: Eye,
      title: "Enhanced Visibility",
      description: "Track products at SKU level with real-time updates",
    },
    {
      icon: BarChart3,
      title: "Performance Monitoring",
      description: "Monitor KPIs and catch exceptions before they impact you",
    },
    {
      icon: Users,
      title: "Advanced Collaboration",
      description: "Seamless communication with all supply chain partners",
    },
    {
      icon: Zap,
      title: "Reliable Data",
      description:
        "Make smarter decisions with accurate, real-time information",
    },
  ];

  return (
    <section
      ref={ref}
      className="overflow-hidden bg-gradient-to-br from-muted/50 to-background py-20"
    >
      <div className="mx-auto max-w-7xl px-4">
        <motion.div
          className="grid items-center gap-16 lg:grid-cols-2"
          variants={containerVariants}
          initial="hidden"
          animate={isInView ? "visible" : "hidden"}
        >
          {/* Image Side */}
          <motion.div className="relative" variants={itemVariants}>
            <motion.div
              variants={imageCardVariants}
              whileHover={{
                scale: 1.02,
                transition: { duration: 0.3 },
              }}
            >
              <Card className="relative overflow-hidden border-0 bg-primary shadow-2xl">
                <div className="absolute inset-0 z-10 bg-gradient-to-r from-primary/20 to-transparent" />
                <CardContent className="relative z-0 p-8">
                  <motion.div
                    whileHover={{ scale: 1.05 }}
                    transition={{ duration: 0.5 }}
                  >
                    <Image
                      src="/upl.png"
                      alt="Ubuntu Logistics Platform"
                      width={600}
                      height={400}
                      className="h-auto w-full rounded-2xl object-cover"
                      priority
                    />
                  </motion.div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Floating Analytics Card */}
            <motion.div
              variants={floatingCardVariants}
              animate="floating"
              className="absolute -bottom-6 -right-6 hidden border shadow-xl lg:block"
            >
              <Card className="border-0 bg-white/90 shadow-2xl backdrop-blur-sm">
                <CardContent className="p-6">
                  <div className="flex items-center gap-4">
                    <motion.div
                      className="rounded-xl bg-green-100 p-3"
                      whileHover={{
                        scale: 1.1,
                        rotate: 360,
                        transition: { duration: 0.5 },
                      }}
                    >
                      <BarChart3 className="h-6 w-6 text-green-600" />
                    </motion.div>
                    <div>
                      <div className="text-sm text-muted-foreground">
                        Cost Savings
                      </div>
                      <motion.div
                        className="text-2xl font-bold text-foreground"
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{
                          delay: 0.5,
                          type: "spring",
                          stiffness: 200,
                        }}
                      >
                        25%
                      </motion.div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Floating Tracking Card */}
            <motion.div
              variants={floatingCardVariants}
              animate="floating"
              transition={{ delay: 0.5 }}
              className="absolute -left-6 -top-6 hidden border shadow-xl lg:block"
            >
              <Card className="border-0 bg-white/90 shadow-2xl backdrop-blur-sm">
                <CardContent className="p-6">
                  <div className="flex items-center gap-4">
                    <motion.div
                      className="rounded-xl bg-blue-100 p-3"
                      whileHover={{
                        scale: 1.1,
                        rotate: 360,
                        transition: { duration: 0.5 },
                      }}
                    >
                      <Eye className="h-6 w-6 text-blue-600" />
                    </motion.div>
                    <div>
                      <div className="text-sm text-muted-foreground">
                        Active Shipments
                      </div>
                      <motion.div
                        className="text-2xl font-bold text-foreground"
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{
                          delay: 0.7,
                          type: "spring",
                          stiffness: 200,
                        }}
                      >
                        847
                      </motion.div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </motion.div>

          {/* Content Side */}
          <motion.div className="space-y-8" variants={containerVariants}>
            <motion.div className="space-y-4" variants={itemVariants}>
              <h2 className="text-4xl font-bold leading-tight text-foreground md:text-5xl">
                Smarter decisions with the{" "}
                <motion.span
                  className="bg-gradient-to-r from-primary via-primary/80 to-primary bg-[length:200%_100%] bg-clip-text text-transparent"
                  variants={gradientVariants}
                  animate="animate"
                >
                  Ubuntu platform
                </motion.span>
              </h2>
              <motion.div
                className="h-1 w-20 rounded-full bg-primary"
                initial={{ width: 0 }}
                animate={{ width: 80 }}
                transition={{ delay: 0.5, duration: 0.8 }}
              />
            </motion.div>

            <motion.p
              className="text-xl leading-relaxed text-muted-foreground"
              variants={itemVariants}
            >
              Build a resilient supply chain, improve strategies and make
              smarter choices with reliable data, enhanced visibility and
              advanced collaboration tools designed for African markets.
            </motion.p>

            {/* Features Grid */}
            <motion.div
              className="grid gap-6 sm:grid-cols-2"
              variants={containerVariants}
            >
              {features.map((feature, index) => (
                <motion.div
                  key={index}
                  variants={itemVariants}
                  whileHover={{
                    y: -5,
                    transition: { duration: 0.3 },
                  }}
                >
                  <Card className="group cursor-pointer border-0 shadow-sm transition-all duration-300 hover:border-primary/20 hover:shadow-2xl">
                    <CardContent className="p-6">
                      <div className="flex items-start gap-4">
                        <motion.div
                          className="flex-shrink-0 rounded-xl bg-primary/10 p-3"
                          variants={featureIconVariants}
                          initial="rest"
                          whileHover="hover"
                        >
                          <feature.icon className="h-6 w-6 text-primary" />
                        </motion.div>
                        <div>
                          <h4 className="mb-2 font-bold text-foreground">
                            {feature.title}
                          </h4>
                          <p className="text-sm leading-relaxed text-muted-foreground">
                            {feature.description}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </motion.div>

            {/* CTA */}
            <motion.div className="pt-4" variants={itemVariants}>
              <Button
                onClick={() => router.push("/register")}
                size="lg"
                className="group relative transform overflow-hidden rounded-full px-8 py-4 font-semibold shadow-lg"
                asChild
              >
                <motion.button
                  whileHover={{
                    scale: 1.05,
                    boxShadow: "0 20px 40px rgba(0,0,0,0.1)",
                  }}
                  whileTap={{ scale: 0.95 }}
                  transition={{ type: "spring", stiffness: 400, damping: 17 }}
                >
                  <motion.span
                    className="absolute inset-0 bg-gradient-to-r from-primary to-primary/80 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                    initial={false}
                  />
                  <span className="relative z-10 flex items-center">
                    Get started now
                    <motion.span
                      animate={{ x: [0, 5, 0] }}
                      transition={{
                        duration: 1.5,
                        repeat: Infinity,
                        repeatType: "loop",
                      }}
                    >
                      <ArrowRight className="ml-2 h-5 w-5" />
                    </motion.span>
                  </span>
                </motion.button>
              </Button>
            </motion.div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
