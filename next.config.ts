import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // R3F and Three.js need transpilation
  transpilePackages: ['three'],

  // Turbopack config (Next.js 16 default bundler)
  turbopack: {},

  // Image optimization
  images: {
    formats: ['image/webp', 'image/avif'],
    remotePatterns: [
      { protocol: 'https', hostname: 'cdn.sanity.io' },
    ],
  },
};

export default nextConfig;
