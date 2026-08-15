/** @type {import('next').NextConfig} */
const nextConfig = {
  // A stray lockfile up in C:\Users\Krish was making Next.js guess the
  // workspace root incorrectly; pin it to this project explicitly.
  turbopack: {
    root: import.meta.dirname,
  },
  images: {
    remotePatterns: [
      {
        protocol: "http",
        hostname: "127.0.0.1",
        port: "8000",
        pathname: "/media/**",
      },
    ],
    // Next.js 16 blocks optimizing images from local/private IPs by default
    // (see node_modules/next/dist/docs/.../upgrading/version-16.md) --
    // the Django backend is 127.0.0.1 in dev, so this has to be opted back in.
    dangerouslyAllowLocalIP: true,
  },
};

export default nextConfig;
