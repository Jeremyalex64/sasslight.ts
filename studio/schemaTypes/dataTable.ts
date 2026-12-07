import { defineArrayMember, defineField, defineType } from "sanity";

export const dataTable = defineType({
  name: "dataTable",
  title: "Data Table",
  type: "object",
  fields: [
    defineField({
      name: "title",
      title: "Title",
      type: "string",
    }),
    defineField({
      name: "columns",
      title: "Columns",
      type: "array",
      of: [defineArrayMember({ type: "string" })],
      validation: (Rule) =>
        Rule.required().min(1).error("Add at least one column."),
    }),
    defineField({
      name: "rows",
      title: "Rows",
      type: "array",
      of: [
        defineArrayMember({
          type: "object",
          fields: [
            defineField({
              name: "cells",
              title: "Cells",
              type: "array",
              of: [defineArrayMember({ type: "string" })],
              validation: (Rule) => Rule.required(),
            }),
          ],
        }),
      ],
      validation: (Rule) => [
        Rule.required().min(1).error("Add at least one row."),
        Rule.custom((rows, context) => {
          const columns = (
            context.parent as { columns?: unknown } | undefined
          )?.columns;
          if (!Array.isArray(rows) || !Array.isArray(columns)) return true;

          const hasMismatchedRow = rows.some((row) => {
            if (!row || typeof row !== "object") return false;
            const cells = (row as { cells?: unknown }).cells;
            return Array.isArray(cells) && cells.length !== columns.length;
          });

          return hasMismatchedRow
            ? "Rows should have the same number of cells as columns."
            : true;
        }).warning(),
      ],
    }),
    defineField({
      name: "note",
      title: "Note",
      type: "string",
    }),
  ],
  preview: {
    select: {
      title: "title",
      columns: "columns",
      rows: "rows",
    },
    prepare({ title, columns, rows }) {
      return {
        title: title || "Data Table",
        subtitle: `${columns?.length ?? 0} columns × ${rows?.length ?? 0} rows`,
      };
    },
  },
});
