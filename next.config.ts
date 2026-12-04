import type { NextConfig } from "next";
const config: NextConfig = {
  poweredByHeader: false,
  serverExternalPackages: ["openid-client"],
  logging: { incomingRequests: { ignore: [/\/api\/security\/auth\/callback/] } },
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
      {key: "Referrer-Policy", value: "no-referrer"},
      {key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()"},
      {key: "Content-Security-Policy", value: "base-uri 'self'; object-src 'none'; frame-ancestors 'none'; form-action 'self'"},
      ...(process.env.REVO_SECURITY_ORIGIN?.startsWith("https:") ? [{ key: "Strict-Transport-Security", value: "max-age=86400" }] : [])
    ]}];
  }
};
export default config;
