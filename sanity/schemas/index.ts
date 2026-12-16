import { schemaTypes as blogSchemaTypes } from "./blog";
import { defineField, defineType } from "sanity";
import { createAffiliateProductSchema } from "./affiliateProduct.js";
import { createNicheSchema } from "./niche.js";
import { dataTable } from "./dataTable";
import { faq } from "./faq";
import { seo } from "./seo";

export { dataTable } from "./dataTable";
export { faq } from "./faq";
export { seo } from "./seo";

export const schemaTypes = [
  ...blogSchemaTypes,
  createNicheSchema({ defineType, defineField }),
  createAffiliateProductSchema({ defineType, defineField }),
  dataTable,
  faq,
  seo,
];
