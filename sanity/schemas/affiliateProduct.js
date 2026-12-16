export function createAffiliateProductSchema({ defineType, defineField }) {
  return defineType({
    name: "affiliateProduct",
    title: "Affiliate Product",
    type: "document",
    fields: [
      defineField({
        name: "name",
        title: "Product Name",
        type: "string",
        validation: (Rule) => Rule.required().max(120),
      }),
      defineField({
        name: "slug",
        title: "Slug",
        type: "slug",
        options: { source: "name", maxLength: 96 },
        validation: (Rule) => Rule.required(),
      }),
      defineField({
        name: "niche",
        title: "Niche",
        type: "reference",
        to: [{ type: "niche" }],
        validation: (Rule) => Rule.required(),
      }),
      defineField({
        name: "shortDescription",
        title: "Short Description",
        type: "text",
        rows: 3,
        validation: (Rule) => Rule.required().max(240),
      }),
      defineField({
        name: "description",
        title: "Full Description",
        type: "text",
        rows: 6,
        validation: (Rule) => Rule.max(5000),
      }),
      defineField({
        name: "affiliateUrl",
        title: "Affiliate URL",
        type: "url",
        description:
          "Optional. Calls to action are omitted when this URL is missing.",
        validation: (Rule) => Rule.uri({ scheme: ["http", "https"] }),
      }),
      defineField({
        name: "landingPageSlug",
        title: "Landing Page Slug",
        type: "slug",
        options: { source: "name", maxLength: 96 },
        description: "Optional slug for an existing Sasslight landing page.",
      }),
      defineField({
        name: "productImage",
        title: "Product Image",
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
        name: "vendorName",
        title: "Vendor Name",
        type: "string",
        validation: (Rule) => Rule.max(120),
      }),
      defineField({
        name: "pricing",
        title: "Verified Pricing",
        type: "object",
        description:
          "Leave empty unless the price has been verified with the vendor.",
        fields: [
          defineField({
            name: "amount",
            title: "Amount",
            type: "number",
            validation: (Rule) => Rule.min(0),
          }),
          defineField({
            name: "currency",
            title: "Currency",
            type: "string",
            description: "ISO 4217 code, for example USD.",
            validation: (Rule) =>
              Rule.custom((value) =>
                value && !/^[A-Z]{3}$/.test(value)
                  ? "Use a three-letter uppercase currency code."
                  : true,
              ),
          }),
          defineField({
            name: "billingPeriod",
            title: "Billing Period",
            type: "string",
            description: "For example, one-time, monthly, or yearly.",
          }),
          defineField({
            name: "verifiedAt",
            title: "Price Verified At",
            type: "date",
            validation: (Rule) => Rule.required(),
          }),
        ],
        validation: (Rule) =>
          Rule.custom((value) => {
            if (!value) return true;
            const hasPrice =
              value.amount !== undefined ||
              Boolean(value.currency) ||
              Boolean(value.billingPeriod);
            return !hasPrice || value.verifiedAt
              ? true
              : "Add the date the price was verified.";
          }),
      }),
      defineField({
        name: "active",
        title: "Active",
        type: "boolean",
        description: "Inactive products are not shown in public product lists.",
        initialValue: true,
        validation: (Rule) => Rule.required(),
      }),
    ],
    preview: {
      select: { title: "name", media: "productImage", active: "active" },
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
