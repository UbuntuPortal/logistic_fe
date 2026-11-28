import { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXTAUTH_URL || "http://localhost:3000";

  return [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: "https://ubuntuafrica.tech/",
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/contacts`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.5,
    },
    // Add more static routes here
  ];
}

// import fs from "fs";
// import { MetadataRoute } from "next";
// import path from "path";

// const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http:localhost:3000";
// const baseDir = "app";
// const excludeDirs = ["api", "fonts", "(auth)", "(dashboard)", "profile"];

// export const revalidate = 3600

// async function getRoutes(): Promise<MetadataRoute.Sitemap> {
//   const fullPath = path.join(process.cwd(), baseDir);
//   const entries = fs.readdirSync(fullPath, { withFileTypes: true });
//   let routes: string[] = ["/"];

//   entries.forEach((entry) => {
//     if (entry.isDirectory() && !excludeDirs.includes(entry.name)) {
//       routes.push(`/${entry.name}`);
//     }
//   });

//   return routes.map((route) => ({
//     url: `${baseUrl}${route}`,
//     lastModified: new Date(),
//     changeFrequency: "weekly",
//     priority: 1.0,
//   }));
// }

// export default function sitemap() {
// return getRoutes();
// }
