"use client";

import dynamic from "next/dynamic";

const SiteBackground = dynamic(
  () => import("@/components/3d/site-background").then((mod) => mod.SiteBackground),
  { ssr: false }
);

export function SiteBackgroundWrapper() {
  return <SiteBackground />;
}
