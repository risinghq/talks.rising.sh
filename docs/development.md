# Development

[mise](https://mise.jdx.dev) installs the tools and runs every task. Run the
tasks from the repository root.

```sh
mise run dev      # the site with hot reload, at http://localhost:3000
mise run check    # typecheck, oxlint, dead code and formatting
mise run format   # oxfmt and terraform fmt; slide sources (.mdx) stay as written
mise run build    # the static site, into site/out
mise run check:layout  # build, then fail on any slide that overflows
mise tasks --all  # every task, including the ones a talk adds
```

## Layout

| Folder                               | Holds                                                                   |
| ------------------------------------ | ----------------------------------------------------------------------- |
| [`packages/deck/`](../packages/deck) | The deck engine: navigation, notes, print, slide components and themes. |
| [`talks/`](../talks)                 | One Bun workspace per talk, with its slides and images.                 |
| [`site/`](../site)                   | The Next.js site that gives each talk a page and lists them all.        |
| [`worker/`](../worker)               | The Cloudflare Worker that serves the built site.                       |

## Deploy

A push to `master` builds the site and uploads it to the Worker through
[`deploy.yml`](../.github/workflows/deploy.yml). `mise run deploy` does the same
from a checkout that has Cloudflare credentials.
