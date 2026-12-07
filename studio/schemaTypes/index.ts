import { schemaTypes as blogSchemaTypes } from "./blog";
import { dataTable } from "./dataTable";
import { seo } from "./seo";

export { dataTable } from "./dataTable";
export { seo } from "./seo";

export const schemaTypes = [...blogSchemaTypes, dataTable, seo];
