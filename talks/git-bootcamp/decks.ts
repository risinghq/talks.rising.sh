// The course's modules in order. The slug is the deck's file name in decks/
// and its URL.
export const decks = [
  {
    slug: "01-everyday-git",
    name: "Everyday git",
    summary: "The commands you use every day, and what each one copies where.",
  },
  { slug: "02-inside-git", name: "Inside git", summary: "Open .git and read what is there, byte by byte." },
  {
    slug: "03-branches-and-merge",
    name: "Branches and merge",
    summary: "A branch is a file with a hash. Switch, merge, rebase and push follow from that.",
  },
  {
    slug: "04-undo-and-rescue",
    name: "Undo and rescue",
    summary:
      "A commit stays when no branch points to it, and the reflog remembers where each branch has been.",
  },
  {
    slug: "05-git-in-a-research-group",
    name: "Git in a research group",
    summary: "Large data, notebooks, and the exact code behind a figure.",
  },
  {
    slug: "06-reading-git-source",
    name: "Reading the git source",
    summary: "When the documentation runs out, the code answers.",
  },
];

export const deckBySlug = (slug: string) => decks.find((d) => d.slug === slug);
