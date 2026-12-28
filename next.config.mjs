// GITHUB_PAGES=1 makes plain files in "out" for GitHub Pages, which has no server of its own.
const forPages = process.env.GITHUB_PAGES === "1";

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  ...(forPages ? { output: "export", trailingSlash: true, images: { unoptimized: true } } : { headers }),
};

async function headers() {
  return [
    {
      source: "/(.*)",
      headers: [
        // SAMEORIGIN (not DENY) so the resume page can embed its own PDF;
        // still blocks other sites from framing us (clickjacking protection).
        { key: "X-Frame-Options", value: "SAMEORIGIN" },
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
      ],
    },
    {
      source: "/assets/(.*)",
      headers: [
        { key: "Cache-Control", value: "public, max-age=3600, must-revalidate" },
      ],
    },
    {
      source: "/_next/static/(.*)",
      headers: [
        { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
      ],
    },
  ];
}

export default nextConfig;
