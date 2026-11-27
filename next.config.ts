import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
    ];
  },
  // Old URLs go to the closest current page (308, permanent). Never remove these.
  async redirects() {
    return [
      { source: "/work", destination: "/portfolio", permanent: true },
      { source: "/portfolio/web-design", destination: "/portfolio", permanent: true },
      { source: "/portfolio/web-design/service-based", destination: "/portfolio#service-based", permanent: true },
      { source: "/portfolio/web-design/ecommerce", destination: "/portfolio#ecommerce", permanent: true },
      { source: "/portfolio/social-media", destination: "/services/social-media", permanent: true },
      { source: "/portfolio/data-solutions", destination: "/services/tech-consulting", permanent: true },
      { source: "/services/data-solutions", destination: "/services/tech-consulting", permanent: true },
      // Short / commonly typed URLs
      { source: "/contact-us", destination: "/contact", permanent: true },
      { source: "/quote", destination: "/contact", permanent: true },
      { source: "/about-us", destination: "/about", permanent: true },
      { source: "/home", destination: "/", permanent: true },
      { source: "/areas", destination: "/locations", permanent: true },
      { source: "/service-areas", destination: "/locations", permanent: true },
      { source: "/guides", destination: "/blog", permanent: true },
      { source: "/marlboro", destination: "/locations/marlboro-nj", permanent: true },
      { source: "/privacy", destination: "/privacy-policy", permanent: true },
    ];
  },
};

export default nextConfig;
