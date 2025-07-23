import { Card } from "@/components/ui/card";
import { Info } from "@/constants/constants";

export default function InfoCards() {
  return (
      <section className="relative -mt-24 z-20 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {Info.map((info, index) => (
                <Card
                    key={info.title}
                    className="group p-8 bg-white/95 backdrop-blur-sm shadow-2xl hover:shadow-3xl border-0 rounded-2xl transform hover:-translate-y-2 transition-all duration-300"
                >
                  <div className="flex flex-col items-center gap-6 text-center">
                    {/* Icon Container */}
                    <div className="relative">
                      <div className="bg-gradient-to-br from-orange-500 to-red-600 p-4 rounded-2xl shadow-lg group-hover:scale-110 transition-transform duration-300">
                        <info.icon className="h-10 w-10 text-white" />
                      </div>
                      {/* Glow Effect */}
                      <div className="absolute inset-0 bg-gradient-to-br from-orange-500 to-red-600 rounded-2xl opacity-0 group-hover:opacity-20 blur-xl transition-opacity duration-300" />
                    </div>

                    {/* Content */}
                    <div className="space-y-3">
                      <h3 className="text-xl font-bold text-gray-900 group-hover:text-orange-600 transition-colors duration-300">
                        {info.title}
                      </h3>
                      <p className="text-gray-600 leading-relaxed">
                        {info.description}
                      </p>
                    </div>

                    {/* Hover Border Effect */}
                    <div className="absolute inset-0 rounded-2xl border-2 border-transparent group-hover:border-gradient-to-r group-hover:from-orange-500 group-hover:to-red-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  </div>
                </Card>
            ))}
          </div>
        </div>
      </section>
  );
}