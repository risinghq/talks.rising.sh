import type { MetadataRoute } from "next";
import { decks } from "@talks/git-bootcamp";
import { topics } from "@talks/diversidad-vegetal";
import { talks } from "./talks";

export const dynamic = "force-static";

const origin = "https://talks.rising.sh";

// Every page the export writes, each at its trailing-slash URL.
export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "/",
    "/temas/",
    ...talks.map((talk) => talk.href),
    ...decks.map((deck) => `/git-bootcamp/${deck.slug}/`),
    ...topics.map((topic) => `/diversidad-vegetal/${topic.slug}/`),
  ];
  return paths.map((path) => ({ url: `${origin}${path}` }));
}
