import type { ExtraProps } from "react-markdown"

type Node = NonNullable<ExtraProps["node"]> | NonNullable<ExtraProps["node"]>["children"][number]

/** What an element of an answer says, without its markup. */
export function textOf(node: Node | undefined): string {
  if (!node) return ""
  if (node.type === "text") return node.value
  return "children" in node ? node.children.map(textOf).join("") : ""
}
