# Git bootcamp

The slides for [git-bootcamp](https://github.com/totallynotdavid/git-bootcamp),
a course on git for researchers. There is one deck per module, in
[`decks/`](decks), and the course's exercises live in that repository.

## Writing a deck

Decks use the format
[Add a talk](../../docs/add-a-talk.md#write-the-slides) describes. This talk
adds the blocks below.

## Commands that run at build time

A code block whose info string is `sh run` runs when the site builds, and the
slide shows each command at the prompt it ran from, with its real output in
git's own colors:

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

### The lines a slide is about

Commands are dark and output is grey. Two options on the info string point at
the output that the slide's title is about. Each takes a regular expression
that is tested against one line at a time:

````md
```sh run mark="^parent " omit="^(author|committer) "
git cat-file -p HEAD
```
````

- `mark` highlights the matching lines. A line that names a commit takes the
  color of that commit's branch in the graph.
- `omit` replaces the matching output lines with `…`. Use it to make room, not
  to hide output the slide needs.

An expression that matches nothing fails the build.

### Commit graphs

An empty `sh graph` block draws the commit graph of the session's current
repository at that point of the deck:

````md
```sh graph

```
````

The graph runs left to right, oldest first, and the branch that `HEAD` points
to runs straight along the top.

A graph written right after a `sh run` block draws the state those commands
left, and the slide shows it above them. A click on a graph, or `Z`, makes it
fill the slide; another click or any move brings the slide back.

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
