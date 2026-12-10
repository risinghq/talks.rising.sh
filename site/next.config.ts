import createMDX from "@next/mdx";
import { createRequire } from "node:module";
import type { NextConfig } from "next";

// A static export: the Worker serves out/ as plain assets.
const config: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  // The deck package ships TypeScript source.
  transpilePackages: ["@slides/deck"],
};

// Turbopack runs the MDX plugins in Rust, so they are named by string with
// serializable options. The loader resolves a bare name from the workspace
// root, where the site's dependencies are not installed, so each is an
// absolute path. The deck plugin draws ```console blocks as terminals and the
// git-bootcamp plugin runs a deck's `sh run` blocks. Shiki
// highlights code at build time, with the dark colors as CSS variables that a
// dark deck theme switches to.
const plugin = createRequire(import.meta.url).resolve;
const withMDX = createMDX({
  options: {
    remarkPlugins: [
      plugin("remark-gfm"),
      plugin("../packages/deck/console.ts"),
      plugin("../talks/git-bootcamp/run.ts"),
    ],
    rehypePlugins: [[plugin("@shikijs/rehype"), { themes: { light: "github-light", dark: "github-dark" } }]],
  },
});

export default withMDX(config);
