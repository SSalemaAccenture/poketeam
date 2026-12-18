import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  images: {
    // Official Pokémon artwork is served from the PokeAPI sprites repository.
    remotePatterns: [
      new URL('https://raw.githubusercontent.com/PokeAPI/sprites/master/**'),
    ],
  },
};

export default nextConfig;
