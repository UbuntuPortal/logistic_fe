/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "gravatar.comm",
        port: "",
        pathname: "/avatar/**",
      },
    ],
  },
};

export default nextConfig;
