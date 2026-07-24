/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  output: "standalone",
  images: {
    remotePatterns: [{ protocol: "https", hostname: "res.cloudinary.com" }],
  },
  env: {
    NEXT_PUBLIC_API_BASE_URL:
      process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:3001/api",
    NEXT_PUBLIC_PROJECT_NAME: "legallens",
    NEXT_PUBLIC_PROJECT_ID: "7",
  },
};

module.exports = nextConfig;
