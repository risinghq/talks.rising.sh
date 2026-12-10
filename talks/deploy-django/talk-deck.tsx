"use client";

import { Deck } from "@slides/deck";
import { markdownSlides } from "@slides/deck/mdx";
import Talk from "./slides.mdx";

const slides = markdownSlides(Talk, { compact: true });

export function TalkDeck() {
  return <Deck slides={slides} theme="indigo" />;
}
