"use client";

import { useEffect, useState } from "react";

declare global {
  interface Window {
    adsbygoogle?: Record<string, never>[];
  }
}

type AdSenseUnitProps = {
  adClient: string;
  adSlot: string;
  width: number;
  height: number;
  placement: "inline" | "sidebar";
};

export default function AdSenseUnit({
  adClient,
  adSlot,
  width,
  height,
  placement,
}: AdSenseUnitProps) {
  const [isVisiblePlacement, setIsVisiblePlacement] = useState(false);

  useEffect(() => {
    const desktopViewport = window.matchMedia("(min-width: 1024px)");
    const updateVisibility = () => {
      setIsVisiblePlacement(
        placement === "sidebar"
          ? desktopViewport.matches
          : !desktopViewport.matches,
      );
    };

    updateVisibility();
    desktopViewport.addEventListener("change", updateVisibility);
    return () => {
      desktopViewport.removeEventListener("change", updateVisibility);
    };
  }, [placement]);

  useEffect(() => {
    if (!isVisiblePlacement) return;
    (window.adsbygoogle = window.adsbygoogle || []).push({});
  }, [adClient, adSlot, isVisiblePlacement]);

  if (!isVisiblePlacement) return null;

  return (
    <ins
      className="adsbygoogle"
      style={{
        display: "inline-block",
        width: `${width}px`,
        height: `${height}px`,
      }}
      data-ad-client={adClient}
      data-ad-slot={adSlot}
    />
  );
}
