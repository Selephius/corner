import type { NextConfig } from "next";

// Static export so the site can be hosted on GitHub Pages (or any static host).
// On Pages the site lives under /<repo>, set via PAGES_BASE_PATH in the deploy workflow.
const basePath = process.env.PAGES_BASE_PATH || "";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  output: "export",
  trailingSlash: true,
  basePath,
  images: { unoptimized: true },
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
};

export default nextConfig;
