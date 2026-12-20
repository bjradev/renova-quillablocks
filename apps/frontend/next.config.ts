import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      {
        source: "/instituciones",
        destination: "/organizaciones",
        permanent: true,
      },
      {
        source: "/revision",
        destination: "/admin/campanas",
        permanent: false,
      },
      {
        source: "/admin/revision",
        destination: "/admin/campanas",
        permanent: false,
      },
      {
        source: "/admin/revision/:id",
        destination: "/admin/campanas/:id",
        permanent: false,
      },
    ];
  },
  agentRules: false,
  experimental: {
    agentUpgrade: false,
  },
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
