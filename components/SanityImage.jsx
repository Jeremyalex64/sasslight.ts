import Image from "next/image";
import { urlFor } from "@/sanity/image-url";

export default function SanityImage({
  value,
  width = 800,
  height = 450,
  sizes = "100vw",
  priority = false,
  className = "",
}) {
  if (!value?.asset) return null;

  return (
    <Image
      src={urlFor(value).width(width).height(height).fit("crop").url()}
      alt={value.alt || ""}
      width={width}
      height={height}
      sizes={sizes}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : "auto"}
      className={className}
    />
  );
}
