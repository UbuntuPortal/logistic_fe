module.exports = {
  apps: [
    {
      name: "UbuntuAfrica-Logistics",
      script: "./.next/standalone/server.js",
      args: "",
      cwd: "/root/logistic_fe",
      instances: 1,
      exec_mode: "fork",
      ignore_watch: ["node_modules", ".next", "logs", "*.log"],
      env_production: {
        PORT: "4000",
        NODE_ENV: "production",
        NEXTAUTH_URL: "https://ubuntuport.com",
        NEXTAUTH_URL_INTERNAL: "http://127.0.0.1:8001",
        NEXTAUTH_TRUST_HOST: "true",
        NEXTAUTH_SECRET: "vxcvdfdvxcvddv35y5686574egvjgnghng66665=",
        NEXT_PUBLIC_AUTH_API_URL: "https://authapi.ubuntuport.com",
        NEXT_PUBLIC_LOGISTICS_BACKEND_API_URL: "https://rootapi.ubuntuport.com",
        NEXT_PUBLIC_REQUEST_BACKEND_API_URL: "https://ubuntuport.com/request",
        NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET: "ubuntu",
        NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME: "drnknbtfz",
      },
    },
  ],
};
