import Image from "next/image";

export default function BannerSection() {
  return (
      <section className="py-16 bg-gradient-to-b from-gray-50 to-white">
        <div className="max-w-6xl mx-auto px-4">
          <div className="relative group">
            {/* Main Banner Image */}
            <div className="overflow-hidden rounded-3xl shadow-2xl">
              <Image
                  src="/Banner.png"
                  alt="Ubuntu Logistics Operations"
                  width={1200}
                  height={600}
                  className="w-full h-auto object-cover transform group-hover:scale-105 transition-transform duration-700"
                  priority
              />
            </div>

            {/* Floating Stats Cards */}
            <div className="absolute -bottom-8 left-8 right-8 hidden md:flex justify-between space-x-4">
              {[
                { number: "500+", label: "Containers Shipped" },
                { number: "15+", label: "Countries Served" },
                { number: "24/7", label: "Support Available" }
              ].map((stat, index) => (
                  <div
                      key={index}
                      className="bg-white rounded-2xl p-6 shadow-xl border border-gray-100 text-center min-w-[160px] transform hover:-translate-y-1 transition-transform duration-300"
                  >
                    <div className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-red-600">
                      {stat.number}
                    </div>
                    <div className="text-sm text-gray-600 font-medium mt-1">
                      {stat.label}
                    </div>
                  </div>
              ))}
            </div>
          </div>
        </div>
      </section>
  );
}