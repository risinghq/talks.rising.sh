# Add a talk

A talk is a Bun workspace in `talks/`, a page in `site/app/`, and a card on the
home page. [`talks/deploy-django/`](../talks/deploy-django) is the model to
copy.

## Write the slides

Write the slides in `talks/<name>/slides.mdx`. Each top-level element is one
slide:

```mdx
import diagram from "./img/diagram.png";

<Title title="Deploy en la nube" subtitle="Django en AWS" />

<Agenda title="Hoy veremos:" />

<Section>Docker</Section>

<Content title="Docker" subtitle="La imagen" notes="Lo que digo en voz alta.">

Markdown, lists and code blocks go here.

</Content>

<Picture src={diagram} alt="La arquitectura final" />
```

The components come from
[`packages/deck/mdx.tsx`](../packages/deck/mdx.tsx):

| Component | Slide                                                                    |
| --------- | ------------------------------------------------------------------------ |
| `Title`   | The cover: `title`, an optional `subtitle`, and children as a meta line. |
| `Agenda`  | A list of every `Section` in the deck, each one a link to its slide.     |
| `Section` | A section break with a large heading.                                    |
| `Focus`   | One sentence on a dark slide.                                            |
| `Content` | A heading, an optional `subtitle` and Markdown.                          |
| `Picture` | One image that fills the slide.                                          |

These go inside a `Content` slide:

| Component            | Use                                                        |
| -------------------- | ---------------------------------------------------------- |
| `Columns` with `Col` | Side-by-side columns. `split="2fr 3fr"` sets their widths. |
| `Callout`            | A boxed note with an optional `title`.                     |
| `Figure`             | An image with an optional `width`, such as `"60%"`.        |

Every slide takes a `notes` prop, which `N` and the presenter window show.
Leave a blank line between a component's tags and the Markdown inside it, or
MDX reads the Markdown as plain text.

Put images in `talks/<name>/img/` and import them at the top of the file.

### Markdown slides

A deck can also be plain Markdown, with `---` between slides and `<Notes>`
for the speaker notes. Build it with `markdownSlides` instead of `mdxSlides`.
[`talks/git-bootcamp/readme.md`](../talks/git-bootcamp/readme.md) describes
the format.

### Slides from data

A talk built from data instead of prose makes its own `Slide` objects, as
[`talks/diversidad-vegetal/table.tsx`](../talks/diversidad-vegetal/table.tsx)
does.

## Make the deck

`talks/<name>/talk-deck.tsx` turns the file into a deck and picks its theme:

```tsx
"use client";

import { Deck } from "@slides/deck";
import { mdxSlides } from "@slides/deck/mdx";
import Talk from "./slides.mdx";

const slides = mdxSlides(Talk);

export function TalkDeck() {
  return <Deck slides={slides} theme="nube" />;
}
```

[Themes](themes.md) lists the theme names. `lang="en"` switches the deck's
own labels, such as the `PDF` button and the presenter window, to English.
Export `TalkDeck` from
`talks/<name>/index.ts`, and name the package `@slides/<name>` in its
`package.json`.

## Give it a page

1. Add `"@slides/<name>": "workspace:*"` to the dependencies in
   [`site/package.json`](../site/package.json), then run `bun install`.
2. Add `@slides/<name>` to `transpilePackages` in
   [`site/next.config.ts`](../site/next.config.ts).
3. Create `site/app/<name>/page.tsx`:

   ```tsx
   import type { Metadata } from "next";
   import { TalkDeck } from "@slides/<name>";
   import "@slides/deck/mdx.css";

   export const metadata: Metadata = { title: "…", description: "…" };

   export default function Page() {
     return <TalkDeck />;
   }
   ```

4. Add the talk to [`site/app/talks.ts`](../site/app/talks.ts). Its `theme`
   colors the card's preview, so use the deck's theme.

`mise run dev` shows it at http://localhost:3000/<name>/.
