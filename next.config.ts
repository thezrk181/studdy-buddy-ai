import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async rewrites() {
    // Use N8N_HOST from environment, fallback to localhost for local dev
    const n8nHost = process.env.N8N_HOST || 'http://localhost:5678';

    return [
      {
        source: '/api/n8n/:path*',
        destination: `${n8nHost}/webhook/:path*`
      }
    ]
  }
};

export default nextConfig;
