import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  async headers() {
    const productionContentSecurityPolicy = [
      "default-src 'self'",
      "base-uri 'self'",
      "object-src 'none'",
      "frame-ancestors 'none'",
      "form-action 'self'",
      "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
      "style-src 'self' 'unsafe-inline' https:",
      "img-src 'self' data: blob: https:",
      "font-src 'self' data: https:",
      "connect-src 'self' https://*.supabase.co https://*.manus.computer",
      "worker-src 'self' blob:",
      "frame-src 'self' https:",
      "upgrade-insecure-requests",
    ].join("; ");

    const baselineHeaders = [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "X-Frame-Options", value: "DENY" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
    ];

    if (process.env.NODE_ENV === "production") {
      baselineHeaders.push({ key: "Content-Security-Policy", value: productionContentSecurityPolicy });
    }

    return [
      {
        source: "/(.*)",
        headers: baselineHeaders,
      },
    ];
  },
};

export default nextConfig;
