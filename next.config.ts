import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  images: {
    qualities: [75, 85],
    unoptimized: true,
  },
};

export default nextConfig;
