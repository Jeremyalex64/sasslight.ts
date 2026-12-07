import { schemaTypes as blogSchemaTypes } from "./blog";
import { dataTable } from "./dataTable";

export { dataTable } from "./dataTable";

export const schemaTypes = [...blogSchemaTypes, dataTable];
