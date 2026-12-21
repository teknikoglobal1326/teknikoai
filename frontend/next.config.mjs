/** @type {import('next').NextConfig} */
const nextConfig = {
  async rewrites() {
    return [
      {
        source: '/backend-media/:path*',
        destination: 'https://konnect.teknikoai.com/uploads/:path*',
      },
      {
        source: '/backend-api/:path*',
        destination: 'https://konnect.teknikoai.com/api/:path*',
      },
    ];
  },
  images: {
    unoptimized: true,
    remotePatterns: [
      { protocol: 'http', hostname: 'localhost' },
      { protocol: 'https', hostname: '**' }
    ]
  }
};

export default nextConfig;
