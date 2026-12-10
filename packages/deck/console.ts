// A remark plugin: turns a ```console fence into <Terminal>. A line that starts
// with a `$ ` or `PS> ` prompt is a command and every other line is its output.

import type { Line } from "./terminal";

type Node = { type: string; lang?: string | null; value?: string; children?: Node[] };

function terminal(source: string): Node {
  const lines: Line[] = source
    .split("\n")
    .map((text) => ({ text, kind: /^(\$|PS>) /.test(text) ? "cmd" : "out" }));
  return {
    type: "mdxJsxFlowElement",
    name: "Terminal",
    attributes: [{ type: "mdxJsxAttribute", name: "lines", value: JSON.stringify(lines) }],
    children: [],
  } as Node;
}

function replace(node: Node) {
  // A leaf must not gain an empty `children` property: later plugins read it.
  if (!node.children) return;
  node.children = node.children.map((child) => {
    if (child.type === "code" && child.lang === "console") return terminal(child.value ?? "");
    replace(child);
    return child;
  });
}

export default function remarkConsole() {
  return replace;
}
