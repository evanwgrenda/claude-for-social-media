/** @type {import('next').NextConfig} */
const nextConfig = {
  // Internal dashboard — keep build strict but don't block on lint during deploy.
  eslint: { ignoreDuringBuilds: true },
};

export default nextConfig;
