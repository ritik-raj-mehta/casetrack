import type { NextConfig } from 'next';
const api = process.env.API_INTERNAL_URL ?? 'http://127.0.0.1:4000';
if (!/^https?:\/\//.test(api)) throw new Error('API_INTERNAL_URL must be an absolute http(s) URL');
const config: NextConfig = {
  distDir: process.env.NEXT_BUILD_DIR ?? '.next',
  transpilePackages: ['@casetrack/contracts'],
  poweredByHeader: false,
  experimental: {cpus:1},
  async rewrites() { return [{ source: '/api/:path*', destination: `${api}/api/:path*` }]; },
  async headers() { return [{ source: '/:path*', headers: [
    {key:'X-Content-Type-Options',value:'nosniff'},
    {key:'Referrer-Policy',value:'same-origin'},
    {key:'X-Frame-Options',value:'DENY'},
    {key:'Cache-Control',value:'no-store'},
    {key:'Content-Security-Policy',value:"default-src 'self'; script-src 'self' 'unsafe-inline'" + (process.env.NODE_ENV === 'development' ? " 'unsafe-eval'" : '') + "; style-src 'self' 'unsafe-inline'; img-src 'self' blob: data:; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'"}
  ]}]; }
};
export default config;
