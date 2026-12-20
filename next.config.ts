import type { NextConfig } from 'next';

const securityHeaders = [
  // Nobody can show the app in an iframe (clickjacking).
  { key: 'X-Frame-Options', value: 'DENY' },
  {
    key: 'Content-Security-Policy',
    value:
      "frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'",
  },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  {
    key: 'Permissions-Policy',
    value: 'camera=(), microphone=(), geolocation=()',
  },
  // Browsers only apply it over HTTPS, so it is harmless on localhost.
  {
    key: 'Strict-Transport-Security',
    value: 'max-age=63072000; includeSubDomains',
  },
];

const nextConfig: NextConfig = {
  images: {
    // Official Pokémon artwork is served from the PokeAPI sprites repository.
    remotePatterns: [
      new URL('https://raw.githubusercontent.com/PokeAPI/sprites/master/**'),
    ],
  },
  async headers() {
    return [{ source: '/:path*', headers: securityHeaders }];
  },
};

export default nextConfig;
