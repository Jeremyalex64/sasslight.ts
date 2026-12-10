import { useMemo } from "react";
import type { ReactNode } from "react";

const nonTextFields = new Set([
  "_key",
  "_type",
  "_ref",
  "_id",
  "href",
  "url",
  "platform",
  "style",
  "fontFamily",
  "fontSize",
  "fontWeight",
  "color",
  "ratio",
  "adClient",
  "adSlot",
  "network",
  "networkPublisherId",
  "networkPlacementId",
  "customNetworkName",
]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function collectText(value: unknown, fieldName?: string): string[] {
  if (typeof value === "string") {
    return fieldName && nonTextFields.has(fieldName) ? [] : [value];
  }

  if (Array.isArray(value)) {
    return value.flatMap((item) => collectText(item, fieldName));
  }

  if (!isRecord(value) || value._type === "adsense") return [];

  if (value._type === "block" && Array.isArray(value.children)) {
    const text = value.children
      .filter(
        (child): child is { _type: "span"; text: string } =>
          isRecord(child) &&
          child._type === "span" &&
          typeof child.text === "string",
      )
      .map((child) => child.text)
      .join("");

    return text ? [text] : [];
  }

  return Object.entries(value).flatMap(([key, child]) =>
    nonTextFields.has(key) ? [] : collectText(child, key),
  );
}

export function BlogBodyInput({
  value,
  renderDefault,
}: {
  value: unknown;
  renderDefault: () => ReactNode;
}) {
  const { wordCount, characterCount } = useMemo(() => {
    const textSegments = collectText(value);

    return {
      wordCount: textSegments.reduce(
        (count, text) => count + (text.match(/\S+/gu)?.length ?? 0),
        0,
      ),
      characterCount: textSegments.reduce(
        (count, text) => count + Array.from(text).length,
        0,
      ),
    };
  }, [value]);

  return (
    <div>
      {renderDefault()}
      <div
        aria-live="polite"
        style={{
          color: "var(--card-muted-fg-color)",
          fontSize: "0.875rem",
          marginTop: "0.5rem",
        }}
      >
        {wordCount.toLocaleString()} words · {characterCount.toLocaleString()}{" "}
        characters (including spaces)
      </div>
    </div>
  );
}
