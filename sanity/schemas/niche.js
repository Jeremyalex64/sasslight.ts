export function createNicheSchema({ defineType, defineField }) {
  return defineType({
    name: "niche",
    title: "Niche",
    type: "document",
    fields: [
      defineField({
        name: "title",
        title: "Title",
        type: "string",
        validation: (Rule) => Rule.required().max(100),
      }),
      defineField({
        name: "slug",
        title: "Slug",
        type: "slug",
        options: { source: "title", maxLength: 96 },
        validation: (Rule) => Rule.required(),
      }),
      defineField({
        name: "description",
        title: "Description",
        type: "text",
        rows: 4,
        validation: (Rule) => Rule.max(500),
      }),
      defineField({
        name: "seoTitle",
        title: "SEO Title",
        type: "string",
        validation: (Rule) => Rule.max(60).warning(),
      }),
      defineField({
        name: "seoDescription",
        title: "SEO Description",
        type: "text",
        rows: 3,
        validation: (Rule) => Rule.max(160).warning(),
      }),
      defineField({
        name: "featuredImage",
        title: "Featured Image",
        type: "image",
        options: { hotspot: true },
        fields: [
          defineField({
            name: "alt",
            title: "Alt Text",
            type: "string",
            validation: (Rule) => Rule.required(),
          }),
        ],
      }),
      defineField({
        name: "active",
        title: "Active",
        type: "boolean",
        description: "Active niches can appear in site navigation.",
        initialValue: true,
        validation: (Rule) => Rule.required(),
      }),
      defineField({
        name: "noIndex",
        title: "Hide From Search Engines",
        type: "boolean",
        description:
          "Only enable for a niche page that should not appear in search results.",
        initialValue: false,
      }),
    ],
    preview: {
      select: { title: "title", media: "featuredImage", active: "active" },
      prepare({ title, media, active }) {
        return {
          title,
          media,
          subtitle: active ? "Active" : "Inactive",
        };
      },
    },
  });
}
