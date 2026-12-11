// The /blog/ index page and /blog/rss.xml. Static export with basePath /blog, so every asset lives under
// /blog/_next/ and cannot clash with the oriz-in root build. oriz-in copies site/out/ into its own out/blog/
// (oriz-in/scripts/blog.ts): there is no Worker or route for this site.
/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  trailingSlash: true,
  basePath: '/blog',
  images: {
    unoptimized: true,
  },
  experimental: {
    optimizePackageImports: ['lucide-react'],
  },
};

export default nextConfig;
