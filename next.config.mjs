/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Folder '.next' di mesin Windows ini terkunci pemeta berkas oleh proses
  // eksternal. Mode dev memakai '.next-dev' terpisah dari build production
  // '.next-build' agar artefak dev tidak menimpa/mengunci build produksi.
  distDir: process.env.NEXT_DIST_DIR || (process.env.NODE_ENV === 'development' ? '.next-dev' : '.next-build'),
  images: {
    domains: ['localhost'],
  },
};

export default nextConfig;