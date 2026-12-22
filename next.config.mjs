/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    serverActions: {
      bodySizeLimit: "100mb",
    },
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "storage.iran.liara.site",
        pathname: "/monowear/**",
      },
      // اگر در آینده از حالت ساب‌دامین باکت استفاده کردید این مورد هم کار می‌کند:
      {
        protocol: "https",
        hostname: "monowear.storage.iran.liara.site",
        pathname: "/**",
      },
    ],
  },
  cacheComponents: false,
  partialPrefetching: false,
  reactCompiler: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
