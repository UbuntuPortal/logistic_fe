// "use client";

// import { ArrowRight } from "lucide-react";
// import { Button } from "@/components/ui/button";
// import { Badge } from "@/components/ui/badge";
// import { Card, CardContent } from "@/components/ui/card";
// import Image from "next/image";
// import { useRouter } from "next/navigation";

// export default function HeroSection() {
//   const router = useRouter();
//   const scrollToNext = () => {
//     window.scrollTo({
//       top: window.innerHeight,
//       behavior: "smooth",
//     });
//   };

//   return (
//     <section className="relative min-h-screen overflow-hidden bg-gradient-to-br from-primary-900 to-primary-700 text-white">
//       {/* Background Elements */}
//       <div className="absolute inset-0">
//         <div className="absolute right-20 top-20 h-96 w-96 rounded-full bg-primary/5 blur-3xl"></div>
//         <div className="absolute bottom-20 left-20 h-80 w-80 rounded-full bg-primary/10 blur-3xl"></div>
//       </div>

//       <div className="container relative z-10 mx-auto px-4 pb-20 pt-32">
//         <div className="grid min-h-[70vh] items-center gap-16 lg:grid-cols-2">
//           {/* Content Side */}
//           <div className="max-w-2xl space-y-8">
//             {/* Badge */}
//             <Badge
//               variant="secondary"
//               className="inline-flex items-center gap-2 border border-primary/20 bg-primary-500 text-white hover:bg-primary/5"
//             >
//               <div className="h-2 w-2 animate-pulse rounded-full bg-primary-50"></div>
//               Award-winning logistics services
//             </Badge>

//             {/* Main Heading */}
//             <div className="space-y-4">
//               <h1 className="text-5xl font-bold leading-tight lg:text-6xl">
//                 Your trusted{" "}
//                 <span className="bg-gradient-to-r from-primary-200 to-primary-100 bg-clip-text text-transparent">
//                   African logistics
//                 </span>{" "}
//                 partner
//               </h1>

//               <p className="max-w-lg text-xl leading-relaxed">
//                 Global experts in container shipping, warehousing and supply
//                 chain management, backed by our proven technology and African
//                 market expertise.
//               </p>
//             </div>

//             {/* CTA Buttons */}
//             <div className="flex flex-col gap-4 sm:flex-row">
//               <Button
//                 onClick={scrollToNext}
//                 size="lg"
//                 className="transform rounded-full px-8 py-4 font-semibold shadow-lg transition-all duration-300 hover:scale-105 hover:shadow-xl"
//               >
//                 Explore Our Services
//                 <ArrowRight className="ml-2 h-5 w-5" />
//               </Button>

//               <Button
//                 variant="outline"
//                 onClick={() => router.push("/register")}
//                 size="lg"
//                 className="rounded-full px-8 py-4 font-semibold text-primary transition-all duration-300"
//               >
//                 Start Shipping
//               </Button>
//             </div>

//             {/* Trust Indicators */}
//             <div className="flex items-center gap-8 border-t border-border pt-8">
//               <div className="text-center">
//                 <div className="text-2xl font-bold">500+</div>
//                 <div className="text-sm text-gray-100">Containers Shipped</div>
//               </div>
//               <div className="text-center">
//                 <div className="text-2xl font-bold">15+</div>
//                 <div className="text-sm text-gray-100">Countries Served</div>
//               </div>
//               <div className="text-center">
//                 <div className="text-2xl font-bold">99.9%</div>
//                 <div className="text-sm text-gray-100">On-Time Delivery</div>
//               </div>
//             </div>
//           </div>

//           {/* Image Side */}
//           <div className="relative">
//             <Card className="overflow-hidden border-0 shadow-2xl">
//               <div className="relative">
//                 <Image
//                   src="/HeroImage2.webp"
//                   alt="Ubuntu Logistics Operations"
//                   width={600}
//                   height={400}
//                   className="h-auto w-full object-cover"
//                   priority
//                 />

//                 {/* Overlay Card */}
//                 <Card className="absolute bottom-6 left-6 right-6 border bg-background/95 shadow-xl backdrop-blur-sm">
//                   <CardContent className="p-6">
//                     <div className="flex items-center justify-between">
//                       <div>
//                         <div className="mb-1 text-sm">Next Shipment</div>
//                         <div className="font-semibold">
//                           Nairobi → Dar es Salaam
//                         </div>
//                       </div>
//                       <div className="text-right">
//                         <div className="mb-1 text-sm text-gray-100">Status</div>
//                         <Badge
//                           variant="default"
//                           className="bg-green-500 text-white hover:bg-green-600"
//                         >
//                           <div className="mr-2 h-2 w-2 rounded-full bg-white"></div>
//                           On Track
//                         </Badge>
//                       </div>
//                     </div>
//                   </CardContent>
//                 </Card>
//               </div>
//             </Card>
//           </div>
//         </div>
//       </div>
//     </section>
//   );
// }

"use client";

import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";

export default function HeroSection() {
  const router = useRouter();

  const scrollToNext = () => {
    window.scrollTo({
      top: window.innerHeight,
      behavior: "smooth",
    });
  };

  return (
    <section className="relative min-h-screen overflow-hidden bg-gradient-to-br from-primary-900 to-primary-700 text-white">
      {/* Background Blurs (with animation) */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="absolute inset-0"
        transition={{ duration: 1 }}
      >
        <motion.div
          className="absolute right-20 top-20 h-96 w-96 rounded-full bg-primary/5 blur-3xl"
          animate={{ y: [0, -20, 0] }}
          transition={{ repeat: Infinity, duration: 12, ease: "easeInOut" }}
        />
        <motion.div
          className="absolute bottom-20 left-20 h-80 w-80 rounded-full bg-primary/10 blur-3xl"
          animate={{ y: [0, 20, 0] }}
          transition={{ repeat: Infinity, duration: 14, ease: "easeInOut" }}
        />
      </motion.div>

      <div className="container relative z-10 mx-auto px-4 pb-20 pt-32">
        <div className="grid min-h-[70vh] items-center gap-16 lg:grid-cols-2">
          {/* LEFT CONTENT */}
          <motion.div
            initial="hidden"
            animate="show"
            variants={{
              hidden: { opacity: 0, y: 30 },
              show: {
                opacity: 1,
                y: 0,
                transition: { staggerChildren: 0.15, duration: 0.6 },
              },
            }}
            className="max-w-2xl space-y-8"
          >
            {/* Badge */}
            <motion.div
              variants={{ hidden: { opacity: 0 }, show: { opacity: 1 } }}
            >
              <Badge
                variant="secondary"
                className="inline-flex items-center gap-2 border border-primary/20 bg-primary-500 text-white hover:bg-primary-600"
              >
                <div className="h-2 w-2 animate-pulse rounded-full bg-primary-50"></div>
                African logistics services
              </Badge>
            </motion.div>

            {/* Heading + Subtext */}
            <motion.div
              variants={{ hidden: { opacity: 0 }, show: { opacity: 1 } }}
            >
              <h1 className="text-5xl font-bold leading-tight lg:text-6xl">
                Your trusted{" "}
                <span className="bg-gradient-to-r from-primary-200 to-primary-100 bg-clip-text text-transparent">
                  African logistics
                </span>{" "}
                partner
              </h1>

              <p className="max-w-lg text-xl leading-relaxed text-gray-100/90">
                Global experts in container shipping, warehousing and supply
                chain management, backed by our proven technology and African
                market expertise.
              </p>
            </motion.div>

            {/* CTAs */}
            <motion.div
              variants={{ hidden: { opacity: 0 }, show: { opacity: 1 } }}
              className="flex flex-col gap-4 sm:flex-row"
            >
              <motion.div
                whileHover={{ scale: 1.06 }}
                whileTap={{ scale: 0.97 }}
              >
                <Button
                  onClick={scrollToNext}
                  size="lg"
                  className="rounded-full px-8 py-4 font-semibold shadow-lg"
                >
                  Explore Our Services
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </motion.div>

              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.96 }}
              >
                <Button
                  variant="outline"
                  onClick={() => router.push("/register")}
                  size="lg"
                  className="rounded-full px-8 py-4 font-semibold text-primary"
                >
                  Start Shipping
                </Button>
              </motion.div>
            </motion.div>

            {/* Trust Indicators */}
            <motion.div
              variants={{ hidden: { opacity: 0 }, show: { opacity: 1 } }}
              className="flex items-center gap-8 border-t border-white/20 pt-8"
            >
              {[
                { value: "500+", label: "Containers Shipped" },
                { value: "15+", label: "Countries Served" },
                { value: "99.9%", label: "On-Time Delivery" },
              ].map((item, idx) => (
                <motion.div
                  key={idx}
                  whileHover={{ scale: 1.1 }}
                  className="text-center"
                >
                  <div className="text-2xl font-bold">{item.value}</div>
                  <div className="text-sm text-gray-100">{item.label}</div>
                </motion.div>
              ))}
            </motion.div>
          </motion.div>

          {/* IMAGE SIDE WITH ANIMATION */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            className="relative"
          >
            <motion.div
              animate={{ y: [0, -8, 0] }}
              transition={{ repeat: Infinity, duration: 6, ease: "easeInOut" }}
            >
              <Card className="overflow-hidden rounded-3xl border-0 shadow-2xl">
                <div className="relative">
                  <Image
                    src="/HeroImage2.webp"
                    alt="Ubuntu Logistics Operations"
                    width={600}
                    height={800}
                    className="w-full object-cover"
                    priority
                  />

                  {/* Overlay Shipment Card */}
                  <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                  >
                    <Card className="absolute bottom-6 left-6 right-6 rounded-2xl border bg-background/95 shadow-xl backdrop-blur-sm">
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                          <div>
                            <div className="mb-1 text-sm">Next Shipment</div>
                            <div className="font-semibold">
                              Nairobi → Dar es Salaam
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="mb-1 text-sm text-gray-100">
                              Status
                            </div>
                            <Badge
                              variant="default"
                              className="bg-green-500 text-white hover:bg-green-600"
                            >
                              <div className="mr-2 h-2 w-2 rounded-full bg-white"></div>
                              On Track
                            </Badge>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                </div>
              </Card>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
