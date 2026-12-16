export function createArticleRelationshipFields({
  defineField,
  defineArrayMember,
  group,
}) {
  return [
    defineField({
      name: "primaryNiche",
      title: "Primary Niche",
      type: "reference",
      group,
      to: [{ type: "niche" }],
      description:
        "Published articles must have a primary niche. Existing articles can be assigned during migration.",
      validation: (Rule) =>
        Rule.custom((value, context) =>
          value || context.document?.publicationStatus !== "published"
            ? true
            : "Select a primary niche before publishing this article.",
        ),
    }),
    defineField({
      name: "relatedNiches",
      title: "Related Niches",
      type: "array",
      group,
      of: [
        defineArrayMember({
          type: "reference",
          to: [{ type: "niche" }],
        }),
      ],
      description: "Add only niches that are genuinely relevant to this article.",
      validation: (Rule) => Rule.unique(),
    }),
    defineField({
      name: "relatedProducts",
      title: "Related Affiliate Products",
      type: "array",
      group,
      of: [
        defineArrayMember({
          type: "reference",
          to: [{ type: "affiliateProduct" }],
          options: {
            filter: ({ document }) => {
              const nicheIds = [
                document?.primaryNiche?._ref,
                ...(document?.relatedNiches || []).map((niche) => niche?._ref),
              ].filter(Boolean);

              return nicheIds.length
                ? {
                    filter: "active == true && niche._ref in $nicheIds",
                    params: { nicheIds },
                  }
                : { filter: "active == true" };
            },
          },
        }),
      ],
      description:
        "Reference existing products. Product details and affiliate URLs remain centrally managed.",
      validation: (Rule) => Rule.unique(),
    }),
    defineField({
      name: "publicationStatus",
      title: "Publication Status",
      type: "string",
      group,
      options: {
        list: [
          { title: "Draft", value: "draft" },
          { title: "Published", value: "published" },
          { title: "Archived", value: "archived" },
        ],
        layout: "radio",
      },
      initialValue: "draft",
      validation: (Rule) =>
        Rule.custom((value, context) =>
          value || context.document?._createdAt
            ? true
            : "Select a publication status.",
        ),
    }),
    defineField({
      name: "featured",
      title: "Featured Article",
      type: "boolean",
      group,
      description: "Feature this article in prominent content sections.",
      initialValue: false,
    }),
  ];
}
