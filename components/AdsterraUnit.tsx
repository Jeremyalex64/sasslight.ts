"use client";

import { useEffect, useMemo, useState } from "react";

type AdsterraUnitProps = {
  zoneKey: string;
  width: number;
  height: number;
  placement: "inline" | "sidebar";
};

function isValidDimension(value: number) {
  return Number.isInteger(value) && value > 0 && value <= 1200;
}

export default function AdsterraUnit({
  zoneKey,
  width,
  height,
  placement,
}: AdsterraUnitProps) {
  const [isVisiblePlacement, setIsVisiblePlacement] = useState(false);

  const srcDoc = useMemo(() => {
    if (!/^[a-zA-Z0-9_-]+$/.test(zoneKey)) return null;
    if (!isValidDimension(width) || !isValidDimension(height)) return null;

    const options = JSON.stringify({
      key: zoneKey,
      format: "iframe",
      height,
      width,
      params: {},
    });

    return `<!doctype html><html><head><meta charset="utf-8"></head><body style="margin:0"><script>window.atOptions=${options};</script><script data-cfasync="false" src="https://bauval.org/22/${encodeURIComponent(zoneKey)}"></script></body></html>`;
  }, [height, width, zoneKey]);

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

  if (!isVisiblePlacement) return null;
  if (!srcDoc) {
    return (
      <div
        className="flex items-center justify-center rounded bg-gray-700 px-4 text-center text-sm text-gray-300"
        style={{ width: `${width}px`, height: `${height}px` }}
      >
        Adsterra setup incomplete: check the zone key and ad dimensions.
      </div>
    );
  }

  return (
    <iframe
      title="Adsterra advertisement"
      srcDoc={srcDoc}
      width={width}
      height={height}
      loading="lazy"
      referrerPolicy="strict-origin-when-cross-origin"
      sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox"
      style={{ border: 0, display: "block" }}
    />
  );
}
