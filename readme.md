<a href="https://rising.sh"><picture><source media="(prefers-color-scheme: dark)" srcset="https://rising.sh/brand/rising-sh-dark.svg"><img alt="rising.sh" src="https://rising.sh/brand/rising-sh-light.svg" height="28"></picture></a>

# talks

Our talks and workshops as slide decks that open in a browser. Each talk is a
folder in [`talks/`](talks), and one Next.js site serves them all as static
pages.

```sh
mise run dev
```

This serves the site at http://localhost:3000 with hot reload.

- Slides written in MDX, or built from data, as the comparison tables in
  [`talks/diversidad-vegetal/`](talks/diversidad-vegetal) are.
- Nine color themes, picked with one prop: `<Deck theme="nube" />`. The site's
  `/temas/` page shows them all.
- The arrow keys or a click on either side of the slide move between slides.
  `N` shows the speaker notes, `F` goes full screen, and `#2` in the URL opens
  the second slide.
- The `PDF` button prints one slide per page.
- Code blocks are highlighted when the site builds.

The manual is in [`docs/`](docs/readme.md).

The deck engine comes from [Railly/talks](https://github.com/Railly/talks),
under the MIT license in [`packages/deck/LICENSE`](packages/deck/LICENSE).
