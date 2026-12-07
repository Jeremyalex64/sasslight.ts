"use client";

import { useState, type ReactNode } from "react";
import { analyzeSeo, type SeoAnalysisInput, type SeoCheckStatus } from "./analysis";

const colors: Record<SeoCheckStatus, string> = {
  good: "#16803c",
  warning: "#c77700",
  bad: "#c53030",
};

type CounterProps = {
  value?: string;
  minimum: number;
  maximum: number;
  renderInput: () => ReactNode;
};

export function CharacterCounter({
  value,
  minimum,
  maximum,
  renderInput,
}: CounterProps) {
  const length = value?.length ?? 0;
  const status =
    length >= minimum && length <= maximum
      ? "good"
      : length < minimum - 10 || length > maximum + 10
        ? "bad"
        : "warning";
  const fill = Math.min(100, (length / maximum) * 100);

  return (
    <div>
      {renderInput()}
      <div style={{ marginTop: 8 }}>
        <div
          aria-label={`${length} characters; recommended ${minimum} to ${maximum}`}
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={maximum}
          aria-valuenow={Math.min(length, maximum)}
          style={{ height: 6, overflow: "hidden", borderRadius: 4, background: "#e5e7eb" }}
        >
          <div
            style={{
              width: `${fill}%`,
              height: "100%",
              background: colors[status],
              transition: "width 120ms ease",
            }}
          />
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 4 }}>
          <small style={{ color: colors[status] }}>
            {length} characters · target {minimum}–{maximum}
          </small>
          <small>{maximum}</small>
        </div>
      </div>
    </div>
  );
}

export type SeoPanelData = SeoAnalysisInput & {
  excerpt?: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImageUrl?: string;
  ogImageAlt?: string;
  coverImageUrl?: string;
};

const panelStyle: React.CSSProperties = {
  border: "1px solid #cbd5e1",
  borderRadius: 8,
  padding: 16,
  marginBottom: 16,
};

export function SeoPanels({ data }: { data: SeoPanelData }) {
  const [device, setDevice] = useState<"desktop" | "mobile">("desktop");
  const analysis = analyzeSeo(data);
  const displayTitle = data.metaTitle || data.title || "Post title";
  const displayDescription =
    data.metaDescription || data.excerpt || "Add a description for this post.";
  const displayUrl = `https://sasslight.com/${data.slug || "post-slug"}`;
  const socialTitle = data.ogTitle || displayTitle;
  const socialDescription = data.ogDescription || displayDescription;
  const socialImage = data.ogImageUrl || data.coverImageUrl;
  const socialImageAlt =
    data.ogImageAlt || data.coverImageAlt || data.title || "Post image";

  return (
    <div>
      <section style={panelStyle} aria-labelledby="seo-analysis-heading">
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span
            aria-label={`${analysis.status} SEO score`}
            style={{
              width: 14,
              height: 14,
              borderRadius: "50%",
              background: colors[analysis.status],
              display: "inline-block",
            }}
          />
          <strong id="seo-analysis-heading">
            SEO analysis · {analysis.score}/100
          </strong>
        </div>
        <ul style={{ padding: 0, margin: "14px 0 0", listStyle: "none" }}>
          {analysis.checks.map((check) => (
            <li
              key={check.id}
              style={{
                display: "grid",
                gridTemplateColumns: "10px minmax(130px, 1fr) 2fr",
                gap: 8,
                alignItems: "start",
                padding: "6px 0",
                borderTop: "1px solid #edf0f2",
              }}
            >
              <span
                aria-label={check.status}
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: "50%",
                  background: colors[check.status],
                  marginTop: 5,
                }}
              />
              <strong style={{ fontSize: 12 }}>{check.label}</strong>
              <span style={{ fontSize: 12 }}>{check.detail}</span>
            </li>
          ))}
        </ul>
      </section>

      <section style={panelStyle} aria-labelledby="search-preview-heading">
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 12,
          }}
        >
          <strong id="search-preview-heading">Google search preview</strong>
          <div role="group" aria-label="Search preview device">
            {(["desktop", "mobile"] as const).map((size) => (
              <button
                key={size}
                type="button"
                aria-pressed={device === size}
                onClick={() => setDevice(size)}
                style={{
                  border: "1px solid #cbd0d6",
                  borderRadius: 4,
                  background: device === size ? "#eef2f7" : "#fff",
                  color: "#1f2937",
                  padding: "4px 8px",
                  marginLeft: 4,
                  cursor: "pointer",
                }}
              >
                {size === "desktop" ? "Desktop" : "Mobile"}
              </button>
            ))}
          </div>
        </div>
        <div
          style={{
            maxWidth: device === "desktop" ? 600 : 360,
            padding: 16,
            border: "1px solid #eceff1",
            borderRadius: 8,
            fontFamily: "Arial, sans-serif",
            background: "#fff",
          }}
        >
          <div style={{ color: "#202124", fontSize: 14 }}>Sasslight</div>
          <div style={{ color: "#5f6368", fontSize: 12, margin: "2px 0 6px" }}>
            {displayUrl}
          </div>
          <div style={{ color: "#1a0dab", fontSize: 20, lineHeight: 1.3 }}>
            {displayTitle}
          </div>
          <div style={{ color: "#4d5156", fontSize: 14, marginTop: 4 }}>
            {displayDescription}
          </div>
        </div>
      </section>

      <section style={panelStyle} aria-labelledby="social-preview-heading">
        <strong id="social-preview-heading">Facebook / X preview</strong>
        <div
          style={{
            maxWidth: 520,
            border: "1px solid #dfe3e8",
            borderRadius: 8,
            overflow: "hidden",
            marginTop: 12,
            fontFamily: "Arial, sans-serif",
          }}
        >
          {socialImage ? (
            <div
              role="img"
              aria-label={socialImageAlt}
              style={{
                width: "100%",
                aspectRatio: "1.91",
                backgroundImage: `url("${socialImage}")`,
                backgroundPosition: "center",
                backgroundSize: "cover",
              }}
            />
          ) : (
            <div
              role="img"
              aria-label="No social image selected"
              style={{
                width: "100%",
                aspectRatio: "1.91",
                background: "#e9edf2",
                display: "grid",
                placeItems: "center",
                color: "#68717d",
              }}
            >
              Cover image preview
            </div>
          )}
          <div style={{ padding: 12, background: "#fff" }}>
            <div style={{ color: "#4b5563", fontSize: 12, textTransform: "uppercase" }}>
              {displayUrl.replace(/^https?:\/\//, "")}
            </div>
            <strong
              style={{
                display: "block",
                marginTop: 5,
                color: "#111827",
                fontSize: 16,
                lineHeight: 1.4,
              }}
            >
              {socialTitle}
            </strong>
            <div
              style={{
                fontSize: 14,
                color: "#374151",
                lineHeight: 1.5,
                marginTop: 4,
              }}
            >
              {socialDescription}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
