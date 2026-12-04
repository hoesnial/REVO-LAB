import type { NextConfig } from "next";
const config: NextConfig = {
  poweredByHeader: false,
  experimental: {
    agentUpgrade: "security",
  },
  async redirects() {
    return [{ source: "/revo-lab/industry-4-demo/:path*", destination: "/revo-lab/industry-4/:path*", permanent: true }];
  },
  async headers() {
    return [{ source: "/(.*)", headers: [
      {key: "X-Content-Type-Options", value: "nosniff"},
      {key: "X-Frame-Options", value: "DENY"},
      {key: "Referrer-Policy", value: "same-origin"}
    ]}];
  }
};
export default config;
