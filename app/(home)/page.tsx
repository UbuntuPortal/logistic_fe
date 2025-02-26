import Image from "next/image";
import Link from "next/link";
import { Card } from "@/components/ui/card";
import { Info, services, Upl } from "@/constants/constants";
import FeatureNews from "@/components/home/Feature-news";

function Home() {
  return (
    <div className="min-h-screen bg-[url(/sky.png)]">
      <main className="">
        {/* Hero Section */}
        <section className="relative h-[500px]">
          <Image
            src="/"
            alt="Trucks on mountain road"
            fill
            className="object-cover brightness-90"
          />
          <div className="absolute inset-0 bg-black/40">
            <div className="container mx-auto px-4 h-full flex flex-col justify-center">
              <h1 className="text-4xl md:text-5xl font-bold text-white mb-6">
                Welcome to The UBUNTU LOGISTICS
              </h1>
            </div>
          </div>
        </section>

        {/* Info Cards */}
        <section className="container sm:px-2 md:px-16 lg:px-52 mx-auto -mt-20 relative z-10">
          <div className="grid sm:grid-cols-3 gap-6">
            {Info.map((info) => (
              <Card className="p-6 bg-white shadow-lg " key={info.title}>
                <div className="flex flex-col items-center gap-4">
                  <div className="bg-[#4a2828] p-3 rounded-full">
                    <info.icon className="h-9 w-9 text-white" />
                  </div>
                  <div className="text-center">
                    <h3 className="font-semibold mb-2">{info.title}</h3>
                    <p className="text-sm text-gray-600">{info.description}</p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </section>
        <section className="container mt-5 mx-auto">
          <div className="flex place-content-center">
            <Image src="/Banner.png" alt="Banner" width={900} height={800} />
          </div>
        </section>
        <section className="container mx-auto mt-8">
          <div className="flex gap-3 flex-col w-full lg:flex-row md:max-w-[100%] lg:max-w-[60%] px-2 md:px-16">
            <div className="mx-auto pt-1.5">
              <Image src="/LogoU.png" alt="Logo" width={100} height={100} />
            </div>
            <div className="space-y-2 text-center md:text-start">
              <h1 className="font-bold text-xl  md:text-3xl text-[#4a2828]">
                Introduction The UBUNTU LOGISTICS
              </h1>
              <p>
                ITL Logistics is a big BU of Indo-Trans Logistics Corporation
                and ITL Logistics to tap into Vietnam’s fast growing market and
                increasing needs for integrated logistics solutions.
              </p>
              <p>
                ITL Logistics combines the expertise and experience that both
                have built up over many years in South East Asia to offer
                integrated logistics solutions and strategic value to our
                clients.
              </p>
              <p>
                ITL Logistics is one of the market leaders in Integrated
                Logistics Service, delivering high quality services to satisfy
                clients’ complex logistics needs to grow your business.
              </p>
            </div>
          </div>
          <Image
            src="/BannerTruck.png"
            alt="good"
            width={1300}
            height={500}
            className="object-cover mx-auto"
          />
        </section>
        <section className="bg-white">
          <div className="text-center py-4 pt-8 px-4">
            <div className="mb-4">
              <Image
                src="/LogoU.png"
                alt="Ubuntu Logistics Logo"
                width={60}
                height={60}
                className="mx-auto"
              />
            </div>
            <h1 className="text-2xl md:text-3xl font-semibold text-gray-900 mb-1">
              Service The Ubuntu Logistics
            </h1>
            <p className="text-sm md:text-base text-gray-600 max-w-2xl mx-auto">
              The first modern LOGISTICS is a hub for all of East Africa&apos;s
              logistics operations and it&apos;s objective is to run a network
              that provides superior service.
            </p>
          </div>

          <div className="max-w-7xl mx-auto px-2 md:px-20 ">
            <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-6">
              {services.map((service, index) => (
                <Link
                  key={index}
                  href={service.href}
                  className="group relative aspect-square overflow-hidden rounded-lg"
                >
                  <Image
                    src={service.image}
                    alt={service.title}
                    fill
                    className="object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                  <div className="absolute bottom-0 left-0 right-0 p-3 bg-[#4a2828]">
                    <h3 className="text-white text-center text-lg font-medium">
                      {service.title}
                    </h3>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* UPL Section */}
        <section className="bg-white">
          <div className="text-center py-8 px-4">
            <div className="mb-4">
              <Image
                src="/LogoU.png"
                alt="Ubuntu Logistics Logo"
                width={60}
                height={60}
                className="mx-auto"
              />
            </div>
            <h1 className="text-2xl md:text-3xl font-semibold text-gray-900 mb-2">
              Value UPL Logistics
            </h1>
          </div>

          <div className="max-w-7xl mx-auto px-16 pb-16">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
              {Upl.map((feature, index) => (
                <div key={index} className="flex flex-col items-center">
                  {/* Number */}
                  <div className="text-6xl font-bold text-gray-300 mb-4">
                    {feature.number}
                  </div>

                  {/* Card */}
                  <div className="relative w-full">
                    {/* Main card */}
                    <div
                      className={`relative bg-white rounded-2xl h-80 text-center p-6 ${feature.borderColor} border-2`}
                    >
                      <div
                        className={`absolute -top-3 left-4 right-4 h-12 ${feature.color} rounded-t-xl`}
                      >
                        <h3 className="text-white text-center py-3 text-sm font-medium px-2">
                          {feature.title}
                        </h3>
                      </div>
                      <div className="mt-10 space-y-5">
                        {feature.points.map((point, idx) => (
                          <p key={idx} className="text-sm text-gray-600">
                            {point}
                          </p>
                        ))}
                      </div>
                    </div>

                    {/* Bottom notch */}
                    <div className="absolute -bottom-6 left-1/2 -translate-x-1/2">
                      <div
                        className={`w-16 h-16 rounded-full ${feature.iconBg} ${feature.borderColor} border-2 flex items-center justify-center`}
                      >
                        <div className={`w-8 h-8 ${feature.textColor}`}>
                          {index === 0 && (
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              fill="none"
                              viewBox="0 0 24 24"
                              strokeWidth={1.5}
                              stroke="currentColor"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M20.25 7.5l-.625 10.632a2.25 2.25 0 01-2.247 2.118H6.622a2.25 2.25 0 01-2.247-2.118L3.75 7.5m8.25 3v6.75m0 0l-3-3m3 3l3-3M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125z"
                              />
                            </svg>
                          )}
                          {index === 1 && (
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              fill="none"
                              viewBox="0 0 24 24"
                              strokeWidth={1.5}
                              stroke="currentColor"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M4.26 10.147a60.436 60.436 0 00-.491 6.347A48.627 48.627 0 0112 20.904a48.627 48.627 0 018.232-4.41 60.46 60.46 0 00-.491-6.347m-15.482 0a50.57 50.57 0 00-2.658-.813A59.905 59.905 0 0112 3.493a59.902 59.902 0 0110.399 5.84c-.896.248-1.783.52-2.658.814m-15.482 0A50.697 50.697 0 0112 13.489a50.702 50.702 0 017.74-3.342M6.75 15a.75.75 0 100-1.5.75.75 0 000 1.5zm0 0v-3.675A55.378 55.378 0 0112 8.443m-7.007 11.55A5.981 5.981 0 006.75 15.75v-1.5"
                              />
                            </svg>
                          )}
                          {index === 2 && (
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              fill="none"
                              viewBox="0 0 24 24"
                              strokeWidth={1.5}
                              stroke="currentColor"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M12 21a9.004 9.004 0 008.716-6.747M12 21a9.004 9.004 0 01-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9S9.515 3 12 3m0 0a8.997 8.997 0 017.843 4.582M12 3a8.997 8.997 0 00-7.843 4.582m15.686 0A11.953 11.953 0 0112 10.5c-2.998 0-5.74-1.1-7.843-2.918m15.686 0A8.959 8.959 0 0121 12c0 .778-.099 1.533-.284 2.253m0 0A17.919 17.919 0 0112 16.5c-3.162 0-6.133-.815-8.716-2.247m0 0A9.015 9.015 0 013 12c0-1.605.42-3.113 1.157-4.418"
                              />
                            </svg>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-white">
          <FeatureNews />
        </section>
      </main>
    </div>
  );
}

export default Home;
