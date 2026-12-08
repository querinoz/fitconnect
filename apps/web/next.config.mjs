import path from "node:path";
import { fileURLToPath } from "node:url";
import withSerwistInit from "@serwist/next";
import { inheritRepoRootEnv } from "./lib/env/inherit-parent-env.mjs";
import { assertFirebasePublicConfigForProductionBuild } from "./lib/env/firebase-production-build.mjs";
import { assertDemoModeOffForProductionBuild } from "./lib/env/demo-production-guard.mjs";
import { assertEnvIsolation } from "./lib/env/app-env.mjs";
import { isPWADisabled, pwaInitOptions } from "./lib/pwa/config.mjs";
import { buildContentSecurityPolicy } from "./lib/security/content-security-policy.mjs";

inheritRepoRootEnv(path.dirname(fileURLToPath(import.meta.url)));
assertFirebasePublicConfigForProductionBuild(process.env);
assertDemoModeOffForProductionBuild(process.env);
assertEnvIsolation(process.env);

const withSerwist = withSerwistInit({
  swSrc: pwaInitOptions.swSrc,
  swDest: pwaInitOptions.swDest,
  disable: isPWADisabled()
});

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  experimental: {
    optimizeCss: true,
    reactCompiler: true,
    optimizePackageImports: [
      "lucide-react",
      "@phosphor-icons/react",
      "motion",
      "recharts",
      "@radix-ui/react-tabs",
      "date-fns",
      "zod",
      "firebase",
      "posthog-js",
      "convex"
    ]
  },
  transpilePackages: [
    "@fitconnect/types",
    "@fitconnect/utils",
    "@fitconnect/api-client",
    "@fitconnect/design-tokens",
    "@fitconnect/maps",
    "@fitconnect/ai",
    "@fitconnect/zenith-core",
    "@fitconnect/zenith-os"
  ],
  allowedDevOrigins: ["*.trycloudflare.com"],
    async headers() {
    return [
      {
        source: "/vendor/maplibre/:path*",
        headers: [
          { key: "Content-Type", value: "text/javascript; charset=utf-8" },
          { key: "Cache-Control", value: "public, max-age=31536000, immutable" }
        ]
      },
      {
        source: "/firebase-messaging-sw.js",
        headers: [
          { key: "Content-Type", value: "application/javascript; charset=utf-8" },
          { key: "Service-Worker-Allowed", value: "/" },
          { key: "Cache-Control", value: "no-cache" }
        ]
      },
      {
        source: "/:path*",
        headers: [
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=(self)"
          },
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains; preload"
          },
          {
            key: "Content-Security-Policy",
            value: buildContentSecurityPolicy(process.env)
          }
        ]
      }
    ];
  },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "ik.imagekit.io" },
      { protocol: "https", hostname: "api.dicebear.com" },
      { protocol: "https", hostname: "i.pravatar.cc" },
      { protocol: "https", hostname: "picsum.photos" },
      { protocol: "https", hostname: "fastly.picsum.photos" }
    ],
    ...(process.env.NEXT_PUBLIC_IMAGEKIT_URL
      ? {
          loader: "custom",
          loaderFile: "./lib/media/imagekit-loader.ts"
        }
      : {})
  },
};

export default withSerwist(nextConfig);
