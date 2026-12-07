import { schemaTypes as blogSchemaTypes } from "./blog";
import { dataTable } from "./dataTable";
import { faq } from "./faq";
import { seo } from "./seo";

export { dataTable } from "./dataTable";
export { faq } from "./faq";
export { seo } from "./seo";

export const schemaTypes = [...blogSchemaTypes, dataTable, faq, seo];
