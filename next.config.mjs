/** @type {import('next').NextConfig} */
const nextConfig = {
  // Team photos are uploaded through a server action (2 MB limit enforced in code).
  experimental: {
    serverActions: { bodySizeLimit: "3mb" },
  },
  // Remove console output in production, but keep errors.
  compiler: {
    removeConsole:
      process.env.NODE_ENV === "production" ? { exclude: ["error"] } : false,
  },
  // Security headers. The Content-Security-Policy is added once the booking,
  // analytics, and map hosts are final (Phase 4).
  // Old routes from the previous site, mapped to their new pages (plan section 10).
  async redirects() {
    const perm = true;
    return [
      { source: "/about-us", destination: "/about", permanent: perm },
      { source: "/services", destination: "/digital-systems", permanent: perm },
      { source: "/portfolio", destination: "/work", permanent: perm },
      { source: "/portfolio/:slug", destination: "/work/:slug", permanent: perm },
      { source: "/contact-us", destination: "/contact", permanent: perm },
      { source: "/get-a-quote", destination: "/contact", permanent: perm },
      { source: "/pricing", destination: "/contact", permanent: perm },
      { source: "/payments/mpesa", destination: "/contact", permanent: perm },
      { source: "/news", destination: "/", permanent: perm },
      { source: "/news/:slug", destination: "/", permanent: perm },
      { source: "/blogs", destination: "/", permanent: perm },
      { source: "/login", destination: "/", permanent: perm },
      { source: "/signup", destination: "/", permanent: perm },
      { source: "/forgot-password", destination: "/", permanent: perm },
      { source: "/reset-password", destination: "/", permanent: perm },
      { source: "/dashboard/:path*", destination: "/", permanent: perm },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
};

export default nextConfig;
