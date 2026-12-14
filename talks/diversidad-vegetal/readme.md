# Diversidad Vegetal

Comparison tables for the UNMSM course, one deck per topic.

Each topic has two files in [`topics/`](topics). The `.ts` file holds the
tables and is listed in [`topics/index.ts`](topics/index.ts). The `.mdx` file
is its deck, in the format
[Add a talk](../../docs/add-a-talk.md#write-the-slides) describes: each slide is
a `<Compare>` of one table, by its `id`, and its notes.

A row holds one cell per column, written as `[text, span]`. A span wider than 1
merges columns that share the trait, and `**word**` marks a key term. A table
with a `tone` takes that palette from [`theme.css`](theme.css).

A topic can also hold `trees`. `<Synoptic topic={...} tree="id" />` draws one as
a synoptic chart: a left-to-right tree of nodes, each with an optional note. Its
styles are in [`synoptic.css`](synoptic.css).
