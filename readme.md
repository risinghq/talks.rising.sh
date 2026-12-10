<a href="https://rising.sh"><picture><source media="(prefers-color-scheme: dark)" srcset="https://rising.sh/brand/rising-sh-dark.svg"><img alt="rising.sh" src="https://rising.sh/brand/rising-sh-light.svg" height="28"></picture></a>

# talks

Our talks and workshops as slide decks that open in a browser. Each talk is a
folder in [`talks/`](talks), and one Next.js site serves them all as static
pages.

```sh
mise run dev
```

This serves the site at http://localhost:3000 with hot reload.

- Slides written in Markdown split by `---`, with MDX components where a slide
  needs more, such as the comparison tables in
  [`talks/diversidad-vegetal/`](talks/diversidad-vegetal).
- Nine color themes, picked with one prop: `<Deck theme="nube" />`. The site's
  `/temas/` page shows them all.
- A presenter window with the next slide, the notes and a timer, kept in step
  with the projected window. [Presenting](docs/presenting.md) lists the keys.
- The `PDF` button prints one slide per page.
- Code blocks are highlighted when the site builds. In
  [`talks/git-bootcamp/`](talks/git-bootcamp), shell commands run at build time
  and the slides show their real output.

The manual is in [`docs/`](docs/readme.md).

The deck engine comes from [Railly/talks](https://github.com/Railly/talks),
under the MIT license in [`packages/deck/LICENSE`](packages/deck/LICENSE).
