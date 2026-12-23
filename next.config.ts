import type { NextConfig } from "next";

// A static site: `next build` exports plain HTML. dist/ holds the generated data
// bundle, so the export goes to site-dist/ (with output "export", distDir names the
// export folder; build files stay in .next/).
const nextConfig: NextConfig = {
  output: "export",
  distDir: "site-dist",
  // backend/index.html rather than backend.html, as the site was laid out before.
  trailingSlash: true,
  poweredByHeader: false,
  images: { unoptimized: true },
  // The repo sits next to other projects with their own lockfiles.
  turbopack: {
    root: import.meta.dirname,
  },
};

export default nextConfig;
