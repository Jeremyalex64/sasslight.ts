import { defineField, defineType } from "sanity";
import {
  MetaDescriptionInput,
  MetaTitleInput,
  SeoInput,
} from "../seo/SeoInput";

export const seo = defineType({
  name: "seo",
  title: "SEO",
  type: "object",
  components: {
    input: SeoInput,
  },
  fields: [
    defineField({
      name: "focusKeyword",
      title: "Focus Keyword",
      type: "string",
    }),
    defineField({
      name: "metaTitle",
      title: "Meta Title",
      type: "string",
      description: "Search result title; aim for 50–60 characters.",
      validation: (Rule) =>
        Rule.custom((value) =>
          value && (value.length < 50 || value.length > 60)
            ? "Aim for 50–60 characters."
            : true,
        ).warning(),
      components: { input: MetaTitleInput },
    }),
    defineField({
      name: "metaDescription",
      title: "Meta Description",
      type: "text",
      rows: 3,
      description: "Search result summary; aim for 140–160 characters.",
      validation: (Rule) =>
        Rule.custom((value) =>
          value && (value.length < 140 || value.length > 160)
            ? "Aim for 140–160 characters."
            : true,
        ).warning(),
      components: { input: MetaDescriptionInput },
    }),
    defineField({
      name: "canonicalUrl",
      title: "Canonical URL",
      type: "url",
      description: "Optional canonical URL override.",
      validation: (Rule) => Rule.uri({ scheme: ["http", "https"] }),
    }),
    defineField({
      name: "noIndex",
      title: "No Index",
      type: "boolean",
      initialValue: false,
      description: "Prevent search engines from indexing this post.",
    }),
    defineField({
      name: "ogTitle",
      title: "Open Graph Title",
      type: "string",
      description: "Optional title for social sharing; defaults to the meta title.",
    }),
    defineField({
      name: "ogDescription",
      title: "Open Graph Description",
      type: "text",
      rows: 3,
      description:
        "Optional description for social sharing; defaults to the meta description.",
    }),
    defineField({
      name: "ogImage",
      title: "Open Graph Image",
      type: "image",
      description: "Optional social image; defaults to the cover image.",
      options: { hotspot: true },
      fields: [
        defineField({
          name: "alt",
          title: "Alt text",
          type: "string",
          description: "Describe this image for screen readers.",
        }),
      ],
    }),
    defineField({
      name: "keywords",
      title: "Keywords",
      type: "array",
      of: [{ type: "string" }],
      description: "Legacy field retained for existing post data.",
      options: { layout: "tags" },
    }),
  ],
});
