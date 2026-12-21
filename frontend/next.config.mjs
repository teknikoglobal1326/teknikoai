// Default to the deployed backend. Local testing is an explicit development-only switch.
const backendOrigin = process.env.NODE_ENV === 'development' && process.env.NEXT_PUBLIC_TEKNIKO_LOCAL_BACKEND === 'true'
  ? 'http://127.0.0.1:5000'
  : 'https://konnect.teknikoai.com';

/** @type {import('next').NextConfig} */
const nextConfig = {
  async rewrites() {
    return [
      {
        source: '/backend-media/:path*',
        destination: backendOrigin + "/uploads/:path*",
      },
      {
        source: '/backend-api/:path*',
        destination: backendOrigin + "/api/:path*",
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
