# Add a talk

A talk is a folder in `talks/`, a page in `site/app/`, and a card on the home
page. [`talks/deploy-django/`](../talks/deploy-django) is the model to copy.
The folder has no `package.json`; a library that a talk needs goes in the root
one, through `bun add <library>`.

## Write the slides

A deck is one MDX file, such as `talks/<name>/slides.mdx`. It is Markdown with
a line of `---` between slides:

```mdx
import diagram from "./img/diagram.png";

# Deploy en la nube

Django en AWS

---

## Hoy veremos

<Agenda />

---

<Section>Docker</Section>

---

<Label>Docker</Label>

## La imagen

Markdown, lists and code blocks go here.

<Notes>

Lo que digo en voz alta.

</Notes>

---

<Picture src={diagram} alt="La arquitectura final" />
```

A slide that opens with a `#` heading is a cover. Every other slide opens with a
`##` heading, unless one of these fills it:

| Component | Slide                                 |
| --------- | ------------------------------------- |
| `Section` | A section break with a large heading. |
| `Focus`   | One sentence on a dark slide.         |
| `Picture` | One image that fills the slide.       |

These go anywhere in a slide, and need no import:

| Component            | Use                                                                  |
| -------------------- | -------------------------------------------------------------------- |
| `Notes`              | Speaker notes. `N` and the presenter window show them.               |
| `Label`              | The topic shown on this slide and those after it, until a `Section`. |
| `Agenda`             | A list of every `Section` in the deck, each one a link to its slide. |
| `Columns` with `Col` | Side-by-side columns. `split="2fr 3fr"` sets their widths.           |
| `Callout`            | A boxed note with an optional `title`.                               |
| `Figure`             | An image with an optional `width`, such as `"60%"`.                  |

Leave a blank line between a component's tags and the Markdown inside it, or
MDX reads the Markdown as plain text.

Put images in `talks/<name>/img/` and import them at the top of the file.

Show a command and its output as text in a `console` block, not as two blocks or
a screenshot. A line that starts with `$ ` or `PS> ` is a command and the rest is
output.

````mdx
```console
$ git log -1 --format='%h %s'
67ad421 Git 2.53
```
````

## Make the deck

`talks/<name>/talk-deck.tsx` turns the file into a deck and picks its theme:

```tsx
"use client";

import { Deck } from "@slides/deck";
import { markdownSlides } from "@slides/deck/mdx";
import Talk from "./slides.mdx";

const slides = markdownSlides(Talk);

export function TalkDeck() {
  return <Deck slides={slides} theme="nube" />;
}
```

`markdownSlides` takes these options:

- `compact`: smaller type, for slides that hold more text and code.
- `components`: the talk's own components, as
  [`git-deck.tsx`](../talks/git-bootcamp/git-deck.tsx) passes them.
- `layouts`: those of them that fill a whole slide when they are all it holds,
  as the comparison tables in
  [`topic-deck.tsx`](../talks/diversidad-vegetal/topic-deck.tsx) do.

[Themes](themes.md) lists the theme names. `lang="en"` switches the deck's
own labels, such as the `PDF` button and the presenter window, to English.
Export `TalkDeck` from
`talks/<name>/index.ts`.

## Give it a page

1. Create `site/app/<name>/page.tsx`:

   ```tsx
   import type { Metadata } from "next";
   import { TalkDeck } from "@talks/<name>";
   import "@slides/deck/mdx.css";

   export const metadata: Metadata = { title: "…", description: "…" };

   export default function Page() {
     return <TalkDeck />;
   }
   ```

2. Add the talk to [`site/app/talks.ts`](../site/app/talks.ts). Its `theme`
   colors the card's preview, so use the deck's theme.

`mise run dev` shows it at http://localhost:3000/<name>/.
