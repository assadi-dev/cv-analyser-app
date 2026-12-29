import type { ExtraProps } from "react-markdown"

type Node = NonNullable<ExtraProps["node"]> | NonNullable<ExtraProps["node"]>["children"][number]

/** What an element of an answer says, without its markup. */
export function textOf(node: Node | undefined): string {
  if (!node) return ""
  if (node.type === "text") return node.value
  return "children" in node ? node.children.map(textOf).join("") : ""
}

/** The same text without its Markdown marks, for a title or a plain text field. */
export function withoutMarks(markdown: string): string {
  return markdown
    .replace(/\*\*|`/g, "")
    // Emphasis by pairs only: a lone star, as in a list, stays.
    .replace(/(^|[^\w*])\*(?=\S)([^*\n]*[^\s*])\*(?![\w*])/g, "$1$2")
    .replace(/^#{1,6}\s+/gm, "")
}
