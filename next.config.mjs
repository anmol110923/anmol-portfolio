/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Always send metadata in <head>, so Medium's import tool sees dates and canonicals.
  htmlLimitedBots: /.*/,
};
export default nextConfig;
