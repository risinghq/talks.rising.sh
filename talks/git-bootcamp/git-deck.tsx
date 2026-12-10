"use client";

import { Deck } from "@slides/deck";
import { markdownSlides } from "@slides/deck/mdx";
import { Bytes } from "./bytes";
import EverydayGit from "./decks/01-everyday-git.mdx";
import InsideGit from "./decks/02-inside-git.mdx";
import BranchesAndMerge from "./decks/03-branches-and-merge.mdx";
import UndoAndRescue from "./decks/04-undo-and-rescue.mdx";
import ResearchGroup from "./decks/05-git-in-a-research-group.mdx";
import ReadingSource from "./decks/06-reading-git-source.mdx";
import { Graph } from "./graph";
import { Terminal } from "./terminal";

const content = {
  "01-everyday-git": EverydayGit,
  "02-inside-git": InsideGit,
  "03-branches-and-merge": BranchesAndMerge,
  "04-undo-and-rescue": UndoAndRescue,
  "05-git-in-a-research-group": ResearchGroup,
  "06-reading-git-source": ReadingSource,
};

// Slides hold render functions, which cannot cross from a server page, so the
// client builds the deck from its slug.
export function GitDeck({ slug }: { slug: string }) {
  const mdx = content[slug as keyof typeof content];
  if (!mdx) return null;
  const slides = markdownSlides(mdx, { components: { Graph, Bytes, Terminal }, morph: [Graph] });
  return <Deck slides={slides} theme="arcilla" lang="en" />;
}
