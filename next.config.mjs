import { withPayload } from "@payloadcms/next/withPayload";

const r2PublicUrl = process.env.NEXT_PUBLIC_R2_PUBLIC_URL;

let r2Hostname;
try {
  if (r2PublicUrl) {
    r2Hostname = new URL(r2PublicUrl).hostname;
  }
} catch {
  r2Hostname = undefined;
}

const remotePatterns = [
  {
    protocol: "https",
    hostname: "utfs.io",
  },
  {
    protocol: "https",
    hostname: "**.r2.dev",
  },
];

if (r2Hostname && !remotePatterns.some((pattern) => pattern.hostname === r2Hostname)) {
  remotePatterns.push({
    protocol: "https",
    hostname: r2Hostname,
  });
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    serverActions: {
      bodySizeLimit: "12mb",
    },
  },
  images: {
    qualities: [75, 100],
    remotePatterns,
  },
  async redirects() {
    return [
      {
        source: "/services/ratings",
        destination: "/articles",
        permanent: true,
      },
    ];
  },
};

export default withPayload(nextConfig);
