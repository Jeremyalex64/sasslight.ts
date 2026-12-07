export type SeoCheckStatus = "good" | "warning" | "bad";

export type SeoCheck = {
  id: string;
  label: string;
  status: SeoCheckStatus;
  detail: string;
};

export type SeoAnalysisInput = {
  title?: string;
  focusKeyword?: string;
  metaTitle?: string;
  metaDescription?: string;
  slug?: string;
  content?: unknown;
  coverImagePresent?: boolean;
  coverImageAlt?: string;
  ogImagePresent?: boolean;
  ogImageAlt?: string;
};

export type SeoAnalysis = {
  score: number;
  status: SeoCheckStatus;
  checks: SeoCheck[];
};

type PortableTextBlock = {
  _type?: string;
  style?: string;
  children?: { _type?: string; text?: string; marks?: string[] }[];
  markDefs?: { _key?: string; _type?: string; href?: string }[];
  alt?: string;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function toBlocks(value: unknown): PortableTextBlock[] {
  if (!Array.isArray(value)) return [];
  return value.filter(
    (block): block is PortableTextBlock =>
      isRecord(block) && typeof block._type === "string",
  );
}

function blockText(block: PortableTextBlock): string {
  return (block.children ?? [])
    .filter((child) => child?._type === "span")
    .map((child) => child.text ?? "")
    .join("");
}

function words(value: string): string[] {
  return value.match(/[a-z0-9]+(?:['’][a-z0-9]+)*/gi) ?? [];
}

function includesKeyword(value: string, keyword: string): boolean {
  const normalizedKeyword = words(keyword).join(" ").toLowerCase();
  if (!normalizedKeyword) return false;
  return ` ${words(value).join(" ").toLowerCase()} `.includes(
    ` ${normalizedKeyword} `,
  );
}

function statusForLength(
  length: number,
  minimum: number,
  maximum: number,
): SeoCheckStatus {
  return length >= minimum && length <= maximum ? "good" : "warning";
}

function linkKinds(blocks: PortableTextBlock[]) {
  const links = blocks.flatMap((block) => {
    const usedMarks = new Set(
      (block.children ?? []).flatMap((child) => child.marks ?? []),
    );
    return (block.markDefs ?? [])
      .filter(
        (mark) =>
          mark?._type === "link" &&
          mark._key &&
          usedMarks.has(mark._key) &&
          typeof mark.href === "string",
      )
      .map((mark) => mark.href as string);
  });

  const internal = links.some((href) => {
    if (href.startsWith("/") && !href.startsWith("//")) return true;
    try {
      const hostname = new URL(href).hostname.toLowerCase();
      return hostname === "sasslight.com" ||
        hostname.endsWith(".sasslight.com") ||
        hostname === "sasslight.jeremyalex64.workers.dev";
    } catch {
      return false;
    }
  });
  const external = links.some((href) => {
    try {
      const protocol = new URL(href).protocol;
      const hostname = new URL(href).hostname.toLowerCase();
      const isInternal =
        hostname === "sasslight.com" ||
        hostname.endsWith(".sasslight.com") ||
        hostname === "sasslight.jeremyalex64.workers.dev";
      return (protocol === "http:" || protocol === "https:") && !isInternal;
    } catch {
      return false;
    }
  });

  return { internal, external };
}

function addCheck(
  checks: SeoCheck[],
  id: string,
  label: string,
  status: SeoCheckStatus,
  detail: string,
) {
  checks.push({ id, label, status, detail });
}

export function analyzeSeo(input: SeoAnalysisInput): SeoAnalysis {
  const blocks = toBlocks(input.content);
  const textBlocks = blocks.filter((block) => block._type === "block");
  const paragraphs = textBlocks.filter(
    (block) => !block.style || block.style === "normal",
  );
  const allText = textBlocks.map(blockText).join(" ");
  const wordList = words(allText);
  const wordCount = wordList.length;
  const keyword = input.focusKeyword?.trim() ?? "";
  const keywordConfigured = Boolean(keyword);
  const normalizedKeyword = words(keyword).join(" ").toLowerCase();
  const normalizedText = words(allText).join(" ").toLowerCase();
  const paddedText = ` ${normalizedText} `;
  const keywordPhrase = ` ${normalizedKeyword} `;
  let keywordOccurrences = 0;
  let keywordPosition =
    keywordConfigured && normalizedKeyword
      ? paddedText.indexOf(keywordPhrase)
      : -1;
  while (keywordPosition !== -1) {
    keywordOccurrences += 1;
    keywordPosition = paddedText.indexOf(
      keywordPhrase,
      keywordPosition + keywordPhrase.length - 1,
    );
  }
  const keywordDensity =
    wordCount > 0 ? (keywordOccurrences / wordCount) * 100 : 0;
  const headingText = textBlocks
    .filter((block) => block.style === "h2" || block.style === "h3")
    .map(blockText)
    .join(" ");
  const firstParagraph = paragraphs.length > 0 ? blockText(paragraphs[0]) : "";
  const bodyImageAlts = blocks
    .filter((block) => block._type === "image")
    .map((block) => block.alt?.trim() ?? "");
  const imageAlts = [
    ...(input.coverImagePresent ? [input.coverImageAlt?.trim() ?? ""] : []),
    ...bodyImageAlts,
    ...(input.ogImagePresent ? [input.ogImageAlt?.trim() ?? ""] : []),
  ];
  const sentenceList = allText
    .match(/[^.!?]+(?:[.!?]+|$)/g)
    ?.map((sentence) => words(sentence).length)
    .filter((count) => count > 0) ?? [];
  const averageSentenceLength =
    sentenceList.length > 0
      ? sentenceList.reduce((total, count) => total + count, 0) /
        sentenceList.length
      : 0;
  const longSentenceShare =
    sentenceList.length > 0
      ? (sentenceList.filter((count) => count > 20).length /
          sentenceList.length) *
        100
      : 0;
  const paragraphLengths = paragraphs
    .map((paragraph) => words(blockText(paragraph)).length)
    .filter((count) => count > 0);
  const averageParagraphLength =
    paragraphLengths.length > 0
      ? paragraphLengths.reduce((total, count) => total + count, 0) /
        paragraphLengths.length
      : 0;
  const hasSubheading = textBlocks.some(
    (block) => block.style === "h2" || block.style === "h3",
  );
  const { internal, external } = linkKinds(textBlocks);
  const checks: SeoCheck[] = [];

  addCheck(
    checks,
    "focus-keyword",
    "Focus keyword",
    keywordConfigured ? "good" : "bad",
    keywordConfigured ? `Target keyword: "${keyword}"` : "Add a focus keyword.",
  );
  addCheck(
    checks,
    "keyword-title",
    "Keyword in title",
    keywordConfigured && includesKeyword(input.title ?? "", keyword)
      ? "good"
      : "bad",
    keywordConfigured
      ? includesKeyword(input.title ?? "", keyword)
        ? "Found in the post title."
        : "Add the focus keyword to the post title."
      : "Set a focus keyword to check the post title.",
  );
  addCheck(
    checks,
    "keyword-meta-title",
    "Keyword in meta title",
    keywordConfigured && includesKeyword(input.metaTitle ?? "", keyword)
      ? "good"
      : "bad",
    keywordConfigured
      ? includesKeyword(input.metaTitle ?? "", keyword)
        ? "Found in the meta title."
        : "Add the focus keyword to the meta title."
      : "Set a focus keyword to check the meta title.",
  );
  addCheck(
    checks,
    "keyword-meta-description",
    "Keyword in meta description",
    keywordConfigured &&
      includesKeyword(input.metaDescription ?? "", keyword)
      ? "good"
      : "bad",
    keywordConfigured
      ? includesKeyword(input.metaDescription ?? "", keyword)
        ? "Found in the meta description."
        : "Add the focus keyword to the meta description."
      : "Set a focus keyword to check the meta description.",
  );
  addCheck(
    checks,
    "keyword-slug",
    "Keyword in slug",
    keywordConfigured && includesKeyword(input.slug ?? "", keyword)
      ? "good"
      : "bad",
    keywordConfigured
      ? includesKeyword(input.slug ?? "", keyword)
        ? "Found in the slug."
        : "Include the focus keyword in the slug."
      : "Set a focus keyword to check the slug.",
  );
  addCheck(
    checks,
    "slug-length",
    "Slug length",
    !input.slug
      ? "warning"
      : input.slug.length > 60
        ? "warning"
        : "good",
    (input.slug?.length ?? 0) > 60
      ? `${input.slug?.length} characters; aim for 60 or fewer.`
      : input.slug
        ? `${input.slug.length} characters (60 or fewer).`
        : "Generate a slug.",
  );
  addCheck(
    checks,
    "keyword-first-paragraph",
    "Keyword in first paragraph",
    keywordConfigured && includesKeyword(firstParagraph, keyword)
      ? "good"
      : "bad",
    keywordConfigured
      ? includesKeyword(firstParagraph, keyword)
        ? "Found in the first paragraph."
        : "Use the focus keyword in the first paragraph."
      : "Set a focus keyword to check the first paragraph.",
  );
  addCheck(
    checks,
    "keyword-subheading",
    "Keyword in an H2 or H3",
    keywordConfigured && includesKeyword(headingText, keyword)
      ? "good"
      : "bad",
    keywordConfigured
      ? includesKeyword(headingText, keyword)
        ? "Found in an H2 or H3."
        : "Use the focus keyword in at least one H2 or H3."
      : "Set a focus keyword to check subheadings.",
  );
  addCheck(
    checks,
    "keyword-image-alt",
    "Keyword in image alt text",
    keywordConfigured &&
      imageAlts.some((alt) => includesKeyword(alt, keyword))
      ? "good"
      : "bad",
    keywordConfigured
      ? imageAlts.some((alt) => includesKeyword(alt, keyword))
        ? "Found in image alt text."
        : "Use the focus keyword in relevant image alt text."
      : "Set a focus keyword to check image alt text.",
  );
  addCheck(
    checks,
    "keyword-density",
    "Keyword density",
    keywordOccurrences === 0
      ? "bad"
      : keywordDensity > 2.5
        ? "warning"
        : "good",
    keywordConfigured
      ? `${keywordDensity.toFixed(1)}% (${keywordOccurrences} use${keywordOccurrences === 1 ? "" : "s"}); keep it at or below 2.5%.`
      : "Set a focus keyword to measure density.",
  );
  addCheck(
    checks,
    "content-length",
    "Content length",
    wordCount < 300 ? "warning" : wordCount > 1000 ? "good" : "warning",
    wordCount < 300
      ? `${wordCount} words; aim for at least 300.`
      : wordCount > 1000
        ? `${wordCount} words; over 1,000.`
        : `${wordCount} words; consider expanding toward 1,000.`,
  );

  const metaTitleLength = input.metaTitle?.length ?? 0;
  const metaDescriptionLength = input.metaDescription?.length ?? 0;
  addCheck(
    checks,
    "meta-title-length",
    "Meta title length",
    statusForLength(metaTitleLength, 50, 60),
    `${metaTitleLength} characters; target 50–60.`,
  );
  addCheck(
    checks,
    "meta-description-length",
    "Meta description length",
    statusForLength(metaDescriptionLength, 140, 160),
    `${metaDescriptionLength} characters; target 140–160.`,
  );
  addCheck(
    checks,
    "internal-link",
    "Internal link",
    internal ? "good" : "warning",
    internal ? "At least one internal link found." : "Add an internal link.",
  );
  addCheck(
    checks,
    "external-link",
    "External link",
    external ? "good" : "warning",
    external ? "At least one external link found." : "Add an external link.",
  );
  addCheck(
    checks,
    "image-alt",
    "Image alt text",
    imageAlts.length === 0 || imageAlts.every(Boolean) ? "good" : "warning",
    imageAlts.length === 0
      ? "No images to check."
      : imageAlts.every(Boolean)
        ? "All images have alt text."
        : `${imageAlts.filter((alt) => !alt).length} image(s) need alt text.`,
  );
  addCheck(
    checks,
    "sentence-length",
    "Average sentence length",
    averageSentenceLength <= 20 ? "good" : averageSentenceLength <= 25 ? "warning" : "bad",
    `${averageSentenceLength.toFixed(1)} words per sentence; aim for 20 or fewer.`,
  );
  addCheck(
    checks,
    "long-sentences",
    "Sentences over 20 words",
    longSentenceShare <= 25
      ? "good"
      : longSentenceShare <= 50
        ? "warning"
        : "bad",
    `${longSentenceShare.toFixed(0)}% of sentences exceed 20 words; aim for 25% or less.`,
  );
  addCheck(
    checks,
    "paragraph-length",
    "Average paragraph length",
    averageParagraphLength <= 100
      ? "good"
      : averageParagraphLength <= 150
        ? "warning"
        : "bad",
    `${averageParagraphLength.toFixed(0)} words per paragraph on average; aim for 100 or fewer.`,
  );
  addCheck(
    checks,
    "subheadings",
    "Subheadings",
    wordCount > 300 && !hasSubheading ? "warning" : "good",
    wordCount > 300 && !hasSubheading
      ? "Add at least one H2 or H3."
      : hasSubheading
        ? "H2/H3 subheadings found."
        : "Subheadings are optional below 300 words.",
  );

  const score = Math.round(
    (checks.reduce(
      (total, check) =>
        total + (check.status === "good" ? 1 : check.status === "warning" ? 0.5 : 0),
      0,
    ) /
      checks.length) *
      100,
  );

  return {
    score,
    status: score >= 80 ? "good" : score >= 55 ? "warning" : "bad",
    checks,
  };
}
