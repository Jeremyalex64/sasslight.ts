"use client";

import { useMemo } from "react";
import { useClient, useFormValue } from "sanity";
import type {
  ObjectInputProps,
  StringInputProps,
  TextInputProps,
} from "sanity";
import {
  createImageUrlBuilder,
  type SanityImageSource,
} from "@sanity/image-url";
import { CharacterCounter, SeoPanels } from "../../sanity/seo/SeoPanels";

type ImageValue = {
  asset?: { _ref?: string; _id?: string; url?: string };
  alt?: string;
};

function isImageSource(value: unknown): value is SanityImageSource {
  if (typeof value === "string") return true;
  if (typeof value !== "object" || value === null) return false;
  const candidate = value as { _ref?: unknown; _id?: unknown; asset?: unknown };
  if (typeof candidate._ref === "string" || typeof candidate._id === "string") {
    return true;
  }
  if (typeof candidate.asset !== "object" || candidate.asset === null) {
    return false;
  }
  const asset = candidate.asset as { _ref?: unknown; _id?: unknown; url?: unknown };
  return (
    typeof asset._ref === "string" ||
    typeof asset._id === "string" ||
    typeof asset.url === "string"
  );
}

function imageUrl(
  builder: ReturnType<typeof createImageUrlBuilder>,
  value: unknown,
): string | undefined {
  return isImageSource(value)
    ? builder.image(value).width(960).height(504).fit("crop").url()
    : undefined;
}

export function MetaTitleInput(props: StringInputProps) {
  return (
    <CharacterCounter
      value={props.value}
      minimum={50}
      maximum={60}
      renderInput={() => props.renderDefault(props)}
    />
  );
}

export function MetaDescriptionInput(props: TextInputProps) {
  return (
    <CharacterCounter
      value={props.value}
      minimum={140}
      maximum={160}
      renderInput={() => props.renderDefault(props)}
    />
  );
}

export function SeoInput(props: ObjectInputProps) {
  const client = useClient({ apiVersion: "2024-01-01" });
  const builder = useMemo(() => createImageUrlBuilder(client), [client]);
  const title = useFormValue(["title"]);
  const excerpt = useFormValue(["excerpt"]);
  const slug = useFormValue(["slug", "current"]);
  const content = useFormValue(["content"]);
  const coverImage = useFormValue(["coverImage"]);
  const seoValue = props.value;
  const cover = (typeof coverImage === "object" && coverImage !== null
    ? coverImage
    : {}) as ImageValue;
  const ogImage = (typeof seoValue?.ogImage === "object" &&
  seoValue.ogImage !== null
    ? seoValue.ogImage
    : {}) as ImageValue;

  return (
    <div>
      <SeoPanels
        data={{
          title: typeof title === "string" ? title : "",
          excerpt: typeof excerpt === "string" ? excerpt : "",
          slug: typeof slug === "string" ? slug : "",
          content,
          focusKeyword:
            typeof seoValue?.focusKeyword === "string"
              ? seoValue.focusKeyword
              : "",
          metaTitle:
            typeof seoValue?.metaTitle === "string" ? seoValue.metaTitle : "",
          metaDescription:
            typeof seoValue?.metaDescription === "string"
              ? seoValue.metaDescription
              : "",
          ogTitle:
            typeof seoValue?.ogTitle === "string" ? seoValue.ogTitle : "",
          ogDescription:
            typeof seoValue?.ogDescription === "string"
              ? seoValue.ogDescription
              : "",
          coverImagePresent: Boolean(coverImage),
          coverImageAlt: cover.alt,
          coverImageUrl: imageUrl(builder, coverImage),
          ogImagePresent: Boolean(seoValue?.ogImage),
          ogImageAlt: ogImage.alt,
          ogImageUrl: imageUrl(builder, seoValue?.ogImage),
        }}
      />
      {props.renderDefault(props)}
    </div>
  );
}
