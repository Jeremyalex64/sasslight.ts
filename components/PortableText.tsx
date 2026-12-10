import { PortableText as PortableTextComponent } from "@portabletext/react";
import Image from "next/image";
import { urlFor } from "@/sanity/image-url";
import AdSenseUnit from "@/components/AdSenseUnit";
import AdsterraUnit from "@/components/AdsterraUnit";

type DataTableRow = {
  _key?: string;
  cells?: (string | null | undefined)[] | null;
};

type DataTableValue = {
  _key?: string;
  title?: string;
  columns?: (string | null | undefined)[] | null;
  rows?: (DataTableRow | null)[] | null;
  note?: string;
};

type FaqItemValue = {
  _key?: string;
  question?: string;
  answer?: string;
};

type FaqValue = {
  _key?: string;
  title?: string;
  items?: (FaqItemValue | null)[] | null;
};

type AdNetworkValue = {
  network?: string;
  customNetworkName?: string;
  adSlot?: string;
  adClient?: string;
  networkPublisherId?: string;
  networkPlacementId?: string;
  width?: number;
  height?: number;
};

const adNetworkTitles: Record<string, string> = {
  adsense: "Google AdSense",
  adsterra: "Adsterra",
  mediavine: "Mediavine",
  ezoic: "Ezoic",
  mediaNet: "Media.net",
  monetag: "Monetag",
};

function AdNetworkBlock({
  value,
  placement,
}: {
  value?: AdNetworkValue;
  placement: "inline" | "sidebar";
}) {
  if (!value) return null;

  const visibilityClass =
    placement === "inline" ? "lg:hidden" : "hidden lg:flex";
  const containerClass =
    placement === "sidebar"
      ? "bg-gray-800 rounded-lg shadow-md p-2"
      : "";
  const marginClass = placement === "sidebar" ? "my-0" : "my-8";
  const width = value.width ?? 300;
  const height = value.height ?? 250;
  const network = value.network ?? "adsense";
  const networkName =
    network === "other"
      ? value.customNetworkName || "Other network"
      : adNetworkTitles[network] || "Ad network";

  if (network === "adsense" && (!value.adSlot || !value.adClient)) {
    return null;
  }

  return (
    <div
      className={`${marginClass} flex justify-center ${visibilityClass} ${containerClass}`}
      style={{ minHeight: `${height}px` }}
    >
      {network === "adsense" ? (
        <AdSenseUnit
          adClient={value.adClient!}
          adSlot={value.adSlot!}
          width={width}
          height={height}
          placement={placement}
        />
      ) : network === "adsterra" ? (
        <AdsterraUnit
          zoneKey={value.networkPlacementId ?? ""}
          width={width}
          height={height}
          placement={placement}
        />
      ) : (
        <div
          className="flex items-center justify-center rounded bg-gray-700 px-4 text-center text-sm text-gray-300"
          style={{ width: `${width}px`, height: `${height}px` }}
        >
          {networkName} integration not configured
        </div>
      )}
    </div>
  );
}

const components = {
  types: {
    image: ({ value }: any) => {
      if (!value?.asset) return null;

      return (
        <div className="my-8">
          <Image
            src={urlFor(value).width(800).height(450).url()}
            alt={value.alt || ""}
            width={800}
            height={450}
            className="rounded-lg w-full"
          />
          {value.alt && (
            <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
              {value.alt}
            </p>
          )}
        </div>
      );
    },
    styledText: ({ value }: any) => {
      const style: React.CSSProperties = {};
      if (value.fontFamily) style.fontFamily = value.fontFamily;
      if (value.fontSize) style.fontSize = value.fontSize;
      if (value.fontWeight) style.fontWeight = value.fontWeight as any;
      if (value.color) style.color = value.color;

      return (
        <div className="my-4" style={style}>
          <PortableTextComponent
            value={value.content}
            components={components}
          />
        </div>
      );
    },
    videoEmbed: ({ value }: any) => {
      if (!value.url) return null;

      let embedUrl = value.url;
      if (value.platform === "youtube") {
        const videoId = value.url.match(
          /(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&]+)/,
        )?.[1];
        if (videoId) {
          embedUrl = `https://www.youtube.com/embed/${videoId}`;
        }
      } else if (value.platform === "vimeo") {
        const videoId = value.url.match(/vimeo\.com\/(\d+)/)?.[1];
        if (videoId) {
          embedUrl = `https://player.vimeo.com/video/${videoId}`;
        }
      }

      return (
        <div className="my-8">
          <div className="relative w-full" style={{ paddingTop: "56.25%" }}>
            <iframe
              src={embedUrl}
              className="absolute top-0 left-0 w-full h-full rounded-lg"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
          {value.caption && (
            <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
              {value.caption}
            </p>
          )}
        </div>
      );
    },
    adsense: ({ value }: { value: AdNetworkValue }) => (
      <AdNetworkBlock value={value} placement="inline" />
    ),
    callout: ({ value }: any) => {
      const styleColors = {
        info: "bg-blue-50 border-blue-200 text-blue-800 dark:bg-blue-900/20 dark:border-blue-800 dark:text-blue-300",
        warning:
          "bg-yellow-50 border-yellow-200 text-yellow-800 dark:bg-yellow-900/20 dark:border-yellow-800 dark:text-yellow-300",
        success:
          "bg-green-50 border-green-200 text-green-800 dark:bg-green-900/20 dark:border-green-800 dark:text-green-300",
        error:
          "bg-red-50 border-red-200 text-red-800 dark:bg-red-900/20 dark:border-red-800 dark:text-red-300",
        tip: "bg-purple-50 border-purple-200 text-purple-800 dark:bg-purple-900/20 dark:border-purple-800 dark:text-purple-300",
      };

      return (
        <div
          className={`my-8 p-4 rounded-lg border ${styleColors[value.style as keyof typeof styleColors] || styleColors.info}`}
        >
          <PortableTextComponent
            value={value.content}
            components={components}
          />
        </div>
      );
    },
    dataTable: ({ value }: { value?: DataTableValue }) => {
      const columns = Array.isArray(value?.columns) ? value.columns : [];
      const rows = Array.isArray(value?.rows)
        ? value.rows.filter(
            (row): row is DataTableRow =>
              Boolean(row) && typeof row === "object",
          )
        : [];
      const title =
        typeof value?.title === "string" && value.title.trim()
          ? value.title
          : undefined;
      const note =
        typeof value?.note === "string" && value.note.trim()
          ? value.note
          : undefined;
      const blockKey = value?._key ?? "data-table";

      if (columns.length === 0) {
        if (!title && !note) return null;
        return (
          <figure className="my-8">
            {title ? (
              <figcaption className="mb-2 font-semibold text-gray-900 dark:text-gray-100">
                {title}
              </figcaption>
            ) : null}
            {note ? (
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {note}
              </p>
            ) : null}
          </figure>
        );
      }

      return (
        <figure className="my-8">
          <div className="max-w-full overflow-x-auto">
            <table className="w-full min-w-max border-collapse text-left text-sm text-gray-800 dark:text-gray-200">
              {title ? (
                <caption className="mb-3 text-left text-base font-semibold text-gray-900 dark:text-gray-100">
                  {title}
                </caption>
              ) : null}
              <thead>
                <tr>
                  {columns.map((column, columnIndex) => (
                    <th
                      key={`${blockKey}-column-${columnIndex}`}
                      scope="col"
                      className="border border-gray-300 bg-gray-100 px-4 py-2 font-semibold text-gray-900 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100"
                    >
                      {column ?? ""}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row, rowIndex) => {
                  const rowKey =
                    row._key ?? `${blockKey}-row-${rowIndex}`;
                  const cells = Array.isArray(row.cells) ? row.cells : [];

                  return (
                    <tr key={rowKey}>
                      {columns.map((_, columnIndex) => (
                        <td
                          key={`${rowKey}-cell-${columnIndex}`}
                          className="border border-gray-300 px-4 py-2 align-top dark:border-gray-700"
                        >
                          {cells[columnIndex] ?? ""}
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {note ? (
            <figcaption className="mt-2 text-sm text-gray-600 dark:text-gray-400">
              {note}
            </figcaption>
          ) : null}
        </figure>
      );
    },
    faq: ({ value }: { value?: FaqValue }) => {
      const items = Array.isArray(value?.items)
        ? value.items.filter(
            (item): item is FaqItemValue =>
              item !== null &&
              typeof item.question === "string" &&
              item.question.trim().length > 0 &&
              typeof item.answer === "string" &&
              item.answer.trim().length > 0,
          )
        : [];
      if (items.length === 0) return null;

      const title =
        typeof value?.title === "string" && value.title.trim()
          ? value.title
          : "Frequently Asked Questions";

      return (
        <section
          aria-label={title}
          className="my-8 rounded-xl border border-gray-700 bg-gray-800/80 p-4 shadow-sm sm:p-6"
        >
          <h2 className="mb-4 text-xl font-bold text-white sm:text-2xl">
            {title}
          </h2>
          <div className="divide-y divide-gray-700">
            {items.map((item, index) => (
              <details
                key={item._key ?? `${value?._key ?? "faq"}-${index}`}
                className="py-4 first:pt-0 last:pb-0"
              >
                <summary className="cursor-pointer font-semibold text-gray-100 marker:text-amber-400 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-400">
                  {item.question}
                </summary>
                <p className="mt-3 whitespace-pre-line leading-relaxed text-gray-300">
                  {item.answer}
                </p>
              </details>
            ))}
          </div>
        </section>
      );
    },
  },
  marks: {
    link: ({ children, value }: any) => (
      <a
        href={value.href}
        className="text-blue-600 hover:text-blue-700 underline"
        target="_blank"
        rel="noopener noreferrer"
      >
        {children}
      </a>
    ),
    highlight: ({ children }: any) => (
      <mark className="bg-yellow-200 dark:bg-yellow-900/30 px-1 rounded">
        {children}
      </mark>
    ),
    style: ({ children, value }: any) => {
      const style: React.CSSProperties = {};
      if (value.fontFamily) style.fontFamily = value.fontFamily;
      if (value.fontSize) style.fontSize = value.fontSize;
      if (value.fontWeight) style.fontWeight = value.fontWeight as any;
      if (value.color) style.color = value.color;

      return <span style={style}>{children}</span>;
    },
  },
  block: {
    h1: ({ children }: any) => (
      <h1 className="text-3xl font-bold mt-8 mb-4">{children}</h1>
    ),
    h2: ({ children }: any) => (
      <h2 className="text-2xl font-bold mt-6 mb-3">{children}</h2>
    ),
    h3: ({ children }: any) => (
      <h3 className="text-xl font-bold mt-4 mb-2">{children}</h3>
    ),
    h4: ({ children }: any) => (
      <h4 className="text-lg font-bold mt-4 mb-2">{children}</h4>
    ),
    h5: ({ children }: any) => (
      <h5 className="text-base font-bold mt-4 mb-2">{children}</h5>
    ),
    h6: ({ children }: any) => (
      <h6 className="text-sm font-bold mt-4 mb-2">{children}</h6>
    ),
    blockquote: ({ children }: any) => (
      <blockquote className="border-l-4 border-zinc-300 pl-4 italic my-4 text-zinc-600 dark:text-zinc-400">
        {children}
      </blockquote>
    ),
  },
  list: {
    bullet: ({ children }: any) => (
      <ul className="list-disc pl-6 my-4 space-y-2">{children}</ul>
    ),
    number: ({ children }: any) => (
      <ol className="list-decimal pl-6 my-4 space-y-2">{children}</ol>
    ),
  },
  listItem: ({ children }: any) => (
    <li className="text-zinc-700 dark:text-zinc-300">{children}</li>
  ),
};

const sidebarComponents = {
  ...components,
  types: {
    ...components.types,
    adsense: ({ value }: { value: AdNetworkValue }) => (
      <AdNetworkBlock value={value} placement="sidebar" />
    ),
  },
};

interface PortableTextProps {
  value: any;
  adPlacement?: "inline" | "sidebar";
}

export default function PortableText({
  value,
  adPlacement = "inline",
}: PortableTextProps) {
  return (
    <PortableTextComponent
      value={value}
      components={adPlacement === "sidebar" ? sidebarComponents : components}
    />
  );
}
