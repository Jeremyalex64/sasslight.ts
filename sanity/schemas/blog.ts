import { defineArrayMember, defineType, defineField } from "sanity";
import { createArticleRelationshipFields } from "./articleRelationships.js";

const fontFamilies = [
  { title: "Inter", value: "Inter, sans-serif" },
  { title: "Roboto", value: "Roboto, sans-serif" },
  { title: "Open Sans", value: "Open Sans, sans-serif" },
  { title: "Lato", value: "Lato, sans-serif" },
  { title: "Montserrat", value: "Montserrat, sans-serif" },
  { title: "Poppins", value: "Poppins, sans-serif" },
  { title: "Source Sans Pro", value: "Source Sans Pro, sans-serif" },
  { title: "Raleway", value: "Raleway, sans-serif" },
  { title: "Merriweather", value: "Merriweather, serif" },
  { title: "Playfair Display", value: "Playfair Display, serif" },
  { title: "Georgia", value: "Georgia, serif" },
  { title: "Times New Roman", value: "Times New Roman, serif" },
  { title: "Arial", value: "Arial, sans-serif" },
  { title: "Helvetica", value: "Helvetica, sans-serif" },
  { title: "Verdana", value: "Verdana, sans-serif" },
  { title: "Tahoma", value: "Tahoma, sans-serif" },
  { title: "Trebuchet MS", value: "Trebuchet MS, sans-serif" },
  { title: "Gill Sans", value: "Gill Sans, sans-serif" },
  { title: "Arial Black", value: "Arial Black, sans-serif" },
  { title: "Impact", value: "Impact, sans-serif" },
  { title: "Comic Sans MS", value: "Comic Sans MS, cursive" },
  { title: "Courier New", value: "Courier New, monospace" },
  { title: "Lucida Console", value: "Lucida Console, monospace" },
  { title: "Monaco", value: "Monaco, monospace" },
  { title: "Fira Code", value: "Fira Code, monospace" },
  { title: "Source Code Pro", value: "Source Code Pro, monospace" },
  { title: "Ubuntu", value: "Ubuntu, sans-serif" },
  { title: "Oswald", value: "Oswald, sans-serif" },
  { title: "Nunito", value: "Nunito, sans-serif" },
  { title: "Quicksand", value: "Quicksand, sans-serif" },
  { title: "Lora", value: "Lora, serif" },
  { title: "PT Sans", value: "PT Sans, sans-serif" },
  { title: "Work Sans", value: "Work Sans, sans-serif" },
  { title: "Karla", value: "Karla, sans-serif" },
  { title: "DM Sans", value: "DM Sans, sans-serif" },
  { title: "Plus Jakarta Sans", value: "Plus Jakarta Sans, sans-serif" },
  { title: "Bebas Neue", value: "Bebas Neue, sans-serif" },
  { title: "Cabin", value: "Cabin, sans-serif" },
  { title: "Josefin Sans", value: "Josefin Sans, sans-serif" },
  { title: "Libre Baskerville", value: "Libre Baskerville, serif" },
  { title: "Cormorant Garamond", value: "Cormorant Garamond, serif" },
  { title: "Crimson Text", value: "Crimson Text, serif" },
  { title: "EB Garamond", value: "EB Garamond, serif" },
  { title: "Libre Franklin", value: "Libre Franklin, sans-serif" },
  { title: "Mulish", value: "Mulish, sans-serif" },
  { title: "Rubik", value: "Rubik, sans-serif" },
  { title: "Sora", value: "Sora, sans-serif" },
  { title: "Space Grotesk", value: "Space Grotesk, sans-serif" },
  { title: "Urbanist", value: "Urbanist, sans-serif" },
  { title: "Varela Round", value: "Varela Round, sans-serif" },
];

export const schemaTypes = [
  defineType({
    name: "blog",
    title: "Blog Post",
    type: "document",
    groups: [
      { name: "content", title: "Content" },
      { name: "seo", title: "SEO" },
    ],
    fields: [
      defineField({
        name: "title",
        title: "Title",
        type: "string",
        group: "content",
        validation: (Rule) => Rule.required(),
      }),
      defineField({
        name: "slug",
        title: "Slug",
        type: "slug",
        group: "content",
        options: {
          source: "title",
          maxLength: 96,
        },
        validation: (Rule) => Rule.required(),
      }),
      defineField({
        name: "publishedAt",
        title: "Published At",
        type: "datetime",
        group: "content",
        initialValue: () => new Date().toISOString(),
      }),
      defineField({
        name: "excerpt",
        title: "Excerpt",
        type: "text",
        group: "content",
        rows: 3,
        description: "Short description for SEO and previews",
      }),
      defineField({
        name: "content",
        title: "Content",
        type: "array",
        group: "content",
        of: [
          defineArrayMember({ type: "faq" }),
          { type: "dataTable" },
          {
            type: "block",
            styles: [
              { title: "Normal", value: "normal" },
              { title: "Heading 1", value: "h1" },
              { title: "Heading 2", value: "h2" },
              { title: "Heading 3", value: "h3" },
              { title: "Heading 4", value: "h4" },
              { title: "Heading 5", value: "h5" },
              { title: "Heading 6", value: "h6" },
              { title: "Quote", value: "blockquote" },
            ],
            lists: [
              { title: "Bullet", value: "bullet" },
              { title: "Numbered", value: "number" },
            ],
            marks: {
              decorators: [
                { title: "Strong", value: "strong" },
                { title: "Emphasis", value: "em" },
                { title: "Underline", value: "underline" },
                { title: "Strike-through", value: "strike-through" },
                { title: "Code", value: "code" },
                { title: "Highlight", value: "highlight" },
              ],
              annotations: [
                {
                  name: "link",
                  type: "object",
                  fields: [
                    {
                      name: "href",
                      type: "string",
                      title: "URL",
                      description: "Enter URL with https:// or http://",
                    },
                  ],
                },
                {
                  name: "style",
                  type: "object",
                  title: "Font Style",
                  fields: [
                    {
                      name: "fontFamily",
                      type: "string",
                      title: "Font Family",
                      options: {
                        list: fontFamilies,
                      },
                    },
                    {
                      name: "fontSize",
                      type: "string",
                      title: "Font Size",
                      options: {
                        list: [
                          { title: "12px", value: "12px" },
                          { title: "14px", value: "14px" },
                          { title: "16px", value: "16px" },
                          { title: "18px", value: "18px" },
                          { title: "20px", value: "20px" },
                          { title: "24px", value: "24px" },
                          { title: "28px", value: "28px" },
                          { title: "32px", value: "32px" },
                          { title: "36px", value: "36px" },
                          { title: "48px", value: "48px" },
                          { title: "64px", value: "64px" },
                        ],
                      },
                    },
                    {
                      name: "fontWeight",
                      type: "string",
                      title: "Font Weight",
                      options: {
                        list: [
                          { title: "100", value: "100" },
                          { title: "200", value: "200" },
                          { title: "300", value: "300" },
                          { title: "400", value: "400" },
                          { title: "500", value: "500" },
                          { title: "600", value: "600" },
                          { title: "700", value: "700" },
                          { title: "800", value: "800" },
                          { title: "900", value: "900" },
                        ],
                      },
                    },
                    {
                      name: "color",
                      type: "string",
                      title: "Text Color",
                    },
                  ],
                },
              ],
            },
          },
          {
            type: "image",
            options: { hotspot: true },
            fields: [
              {
                name: "alt",
                type: "string",
                title: "Alt text",
                description: "Important for accessibility and SEO",
              },
            ],
          },
          {
            name: "videoEmbed",
            type: "object",
            title: "Video Embed",
            fields: [
              {
                name: "url",
                type: "url",
                title: "Video URL",
                description: "YouTube, Vimeo, or other video URL",
              },
              {
                name: "platform",
                type: "string",
                title: "Platform",
                options: {
                  list: [
                    { title: "YouTube", value: "youtube" },
                    { title: "Vimeo", value: "vimeo" },
                    { title: "Custom", value: "custom" },
                  ],
                },
              },
              {
                name: "caption",
                type: "string",
                title: "Caption",
              },
            ],
            preview: {
              select: {
                url: "url",
              },
              prepare({ url }) {
                return {
                  title: "Video",
                  subtitle: url,
                };
              },
            },
          },
          {
            name: "adsense",
            type: "object",
            title: "Ad Network Ad",
            fields: [
              {
                name: "network",
                type: "string",
                title: "Ad Network",
                description:
                  "Select the provider for this placement. Non-AdSense providers will need a frontend integration before they can serve ads. Do not enter scripts or HTML here.",
                initialValue: "adsense",
                options: {
                  list: [
                    { title: "Google AdSense", value: "adsense" },
                    { title: "Adsterra", value: "adsterra" },
                    { title: "Mediavine", value: "mediavine" },
                    { title: "Ezoic", value: "ezoic" },
                    { title: "Media.net", value: "mediaNet" },
                    { title: "Monetag", value: "monetag" },
                    { title: "Other", value: "other" },
                  ],
                },
              },
              {
                name: "customNetworkName",
                type: "string",
                title: "Other Network Name",
                hidden: ({ parent }) => parent?.network !== "other",
              },
              {
                name: "networkPublisherId",
                type: "string",
                title: "Publisher / Account ID",
                description:
                  "Enter the non-secret publisher identifier required by the selected provider. Do not enter API keys or scripts.",
                hidden: ({ parent }) =>
                  !parent?.network || parent.network === "adsense",
              },
              {
                name: "networkPlacementId",
                type: "string",
                title: "Placement / Zone ID",
                description:
                  "For Adsterra, enter the key from its code snippet here. Do not paste the script itself.",
                hidden: ({ parent }) =>
                  !parent?.network || parent.network === "adsense",
              },
              {
                name: "adSlot",
                type: "string",
                title: "AdSense Ad Slot ID",
                description: "Your Google AdSense ad slot ID",
                hidden: ({ parent }) =>
                  parent?.network !== undefined &&
                  parent.network !== "adsense",
              },
              {
                name: "adClient",
                type: "string",
                title: "AdSense Publisher ID",
                description: "Your Google AdSense publisher ID (ca-pub-xxx)",
                hidden: ({ parent }) =>
                  parent?.network !== undefined &&
                  parent.network !== "adsense",
              },
              {
                name: "width",
                type: "number",
                title: "Width",
                initialValue: 300,
              },
              {
                name: "height",
                type: "number",
                title: "Height",
                initialValue: 250,
              },
            ],
            preview: {
              select: {
                network: "network",
                customNetworkName: "customNetworkName",
                adSlot: "adSlot",
                networkPlacementId: "networkPlacementId",
              },
              prepare({ network, customNetworkName, adSlot, networkPlacementId }) {
                const titles: Record<string, string> = {
                  adsense: "Google AdSense",
                  adsterra: "Adsterra",
                  mediavine: "Mediavine",
                  ezoic: "Ezoic",
                  mediaNet: "Media.net",
                  monetag: "Monetag",
                  other: customNetworkName || "Other ad network",
                };

                return {
                  title: `${titles[network || "adsense"] || "Ad network"} Ad`,
                  subtitle:
                    network === "adsense" ? adSlot : networkPlacementId,
                };
              },
            },
          },
          {
            name: "callout",
            type: "object",
            title: "Callout Box",
            fields: [
              {
                name: "content",
                type: "array",
                of: [{ type: "block" }],
              },
              {
                name: "style",
                type: "string",
                title: "Style",
                options: {
                  list: [
                    { title: "Info", value: "info" },
                    { title: "Warning", value: "warning" },
                    { title: "Success", value: "success" },
                    { title: "Error", value: "error" },
                    { title: "Tip", value: "tip" },
                  ],
                },
              },
            ],
          },
          {
            name: "twoColumn",
            type: "object",
            title: "Two Column Layout",
            fields: [
              {
                name: "leftColumn",
                type: "array",
                of: [{ type: "block" }],
                title: "Left Column Content",
              },
              {
                name: "rightColumn",
                type: "array",
                of: [{ type: "block" }],
                title: "Right Column Content",
              },
              {
                name: "ratio",
                type: "string",
                title: "Column Ratio",
                description: "Width ratio between left and right columns",
                options: {
                  list: [
                    { title: "50/50", value: "50-50" },
                    { title: "60/40", value: "60-40" },
                    { title: "70/30", value: "70-30" },
                    { title: "40/60", value: "40-60" },
                    { title: "30/70", value: "30-70" },
                  ],
                },
                initialValue: "50-50",
              },
            ],
            preview: {
              select: {
                leftColumn: "leftColumn",
                rightColumn: "rightColumn",
              },
              prepare({ leftColumn, rightColumn }) {
                const leftText = leftColumn?.[0]?.children?.[0]?.text || "";
                const rightText = rightColumn?.[0]?.children?.[0]?.text || "";
                return {
                  title: "Two Column Layout",
                  subtitle: `${leftText.substring(0, 20)}... | ${rightText.substring(0, 20)}...`,
                };
              },
            },
          },
        ],
      }),
      defineField({
        name: "coverImage",
        title: "Cover Image",
        type: "image",
        group: "content",
        options: { hotspot: true },
        fields: [
          {
            name: "alt",
            type: "string",
            title: "Alt text",
            description: "Important for accessibility and SEO",
          },
        ],
      }),
      defineField({
        name: "seo",
        title: "SEO",
        type: "seo",
        group: "seo",
      }),
      defineField({
        name: "author",
        title: "Author",
        type: "string",
        group: "content",
      }),
      defineField({
        name: "categories",
        title: "Categories",
        type: "array",
        group: "content",
        of: [{ type: "string" }],
        options: {
          layout: "tags",
        },
      }),
      ...createArticleRelationshipFields({
        defineField,
        defineArrayMember,
        group: "content",
      }),
      defineField({
        name: "relatedPosts",
        title: "Related Posts",
        type: "array",
        group: "content",
        of: [
          {
            type: "reference",
            to: [{ type: "blog" }],
          },
        ],
        description: "Select related blog posts to display",
      }),
    ],
    preview: {
      select: {
        title: "title",
        media: "coverImage",
        publishedAt: "publishedAt",
      },
      prepare({ title, media, publishedAt }) {
        return {
          title,
          media,
          subtitle: publishedAt
            ? new Date(publishedAt).toLocaleDateString()
            : "Draft",
        };
      },
    },
  }),
];
