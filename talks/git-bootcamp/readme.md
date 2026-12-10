# Git bootcamp

The slides for [git-bootcamp](https://github.com/totallynotdavid/git-bootcamp),
a course on git for researchers. There is one deck per module, in
[`decks/`](decks), and the course's exercises live in that repository.

## Writing a deck

A deck is Markdown. A line with `---` starts a new slide. The first slide is
the cover when it opens with a `#` heading. A slide that opens with
`<Section>` is a dark section divider. Every other slide opens with a `##`
heading.

The components need no import:

| Component               | Use                                                        |
| ----------------------- | ---------------------------------------------------------- |
| `<Notes>`               | Speaker notes. `N` and the presenter window show them.     |
| `<Section>`             | The title of a section divider.                            |
| `<Columns>` and `<Col>` | Side-by-side columns. `split="2fr 3fr"` sets their widths. |
| `<Callout title="...">` | A boxed remark.                                            |

Leave a blank line after an opening tag and before a closing tag, so the
Markdown inside is parsed.

## Commands that run at build time

A code block whose info string is `sh run` runs when the site builds, and the
slide shows each command with its real output:

````md
```sh run
git init -q spectra
cd spectra
git status --short
```
````

- Each line is one command. A line that ends in `\` continues on the next,
  and the slide shows the continued line after a `>` prompt.
- A line that starts with `#` is shown and not run.
- A command that starts with `!` must fail. Any other command must succeed.
  An unexpected exit status fails the build, with the file, the line and the
  output.
- All the blocks of one deck run in one shell session, in order. The working
  directory and the files carry over from one block to the next.

The session has a fixed author, date, timezone and locale, so a build gives
the same hashes every time. The default branch is `main`.
[`run.ts`](run.ts) implements these blocks.

### Commit graphs

An empty `sh graph` block draws the commit graph of the session's current
repository at that point of the deck:

````md
```sh graph

```
````

The graph runs left to right, oldest first, and the branch that `HEAD` points
to runs straight along the top.

### Object bytes

A `sh bytes` block shows the bytes git stores for an object, as a hex dump
with the header and its NUL marked. The block holds one revision:

````md
```sh bytes
HEAD:fit.py
```
````

## Adding a module

1. Write `decks/NN-name.mdx`.
2. Add the module to [`decks.ts`](decks.ts), with the same slug, a name and a
   one-line summary.
3. Import the file in [`git-deck.tsx`](git-deck.tsx) and add it to `content`.

The module's page is `/git-bootcamp/NN-name/`, and the course page lists it.
