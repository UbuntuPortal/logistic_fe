import Link from "next/link";
import Image from "next/image";

const Logo = () => {
  return (
    <>
      {/* Logo */}
      <Link href="/" className="group flex items-center space-x-3">
        <div className="relative">
          <Image
            src="/whiteportexperience.png"
            alt="Ubuntu Logistics"
            height={40}
            width={40}
            priority
            className="transition-transform duration-300 group-hover:scale-105"
          />
        </div>
        <div className="hidden sm:block">
          <div className="text-xl font-bold text-white">
            Ubuntu<span className="text-primary-200">Logistics</span>
          </div>
        </div>
      </Link>
    </>
  );
};

export default Logo;
