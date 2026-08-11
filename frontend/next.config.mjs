/** @type {import('next').NextConfig} */
const nextConfig = {
  // A stray lockfile up in C:\Users\Krish was making Next.js guess the
  // workspace root incorrectly; pin it to this project explicitly.
  turbopack: {
    root: import.meta.dirname,
  },
};

export default nextConfig;
