"use client";

import { Deck } from "@slides/deck";
import { markdownSlides } from "@slides/deck/mdx";
import { Synoptic } from "./synoptic";
import { Compare } from "./table";
import briofitos from "./topics/briofitos.mdx";
import eudicotiledoneas from "./topics/eudicotiledoneas.mdx";
import helechos from "./topics/helechos.mdx";
import hongos from "./topics/hongos.mdx";
import monocotiledoneas from "./topics/monocotiledoneas.mdx";

const decks = Object.fromEntries(
  Object.entries({ briofitos, eudicotiledoneas, helechos, hongos, monocotiledoneas }).map(([slug, mdx]) => [
    slug,
    markdownSlides(mdx, { layouts: { Compare, Synoptic } }),
  ]),
);

// Slides hold render functions, which cannot cross from a server page, so the
// client looks the topic up by slug.
export function TopicDeck({ slug }: { slug: string }) {
  const slides = decks[slug];
  if (!slides) return null;
  return (
    <div className={`theme-${slug}`}>
      <Deck slides={slides} />
    </div>
  );
}
