import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { createElement } from "react";
import { schemaTypes } from "./sanity/schemas";
import { BlogBodyInput } from "./studio/components/BlogBodyInput";

export default defineConfig({
  name: "sasslight",
  title: "Sasslight Blog",

  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || "",
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET || "production",

  plugins: [
    structureTool({
      structure: (S) =>
        S.list()
          .title("Content")
          .items([S.documentTypeListItem("blog").title("Blog Posts")]),
    }),
  ],

  form: {
    components: {
      input: (props) => {
        if (props.path.length !== 1 || props.path[0] !== "content") {
          return props.renderDefault(props);
        }

        return createElement(BlogBodyInput, {
          value: props.value,
          renderDefault: () => props.renderDefault(props),
        });
      },
    },
  },

  schema: {
    types: schemaTypes,
  },
});
