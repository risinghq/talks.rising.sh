import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { deckBySlug, decks, GitDeck } from "@slides/git-bootcamp";

type Props = { params: Promise<{ modulo: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return decks.map((d) => ({ modulo: d.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const deck = deckBySlug((await params).modulo);
  return { title: `${deck?.name} · Git bootcamp`, description: deck?.summary };
}

export default async function Page({ params }: Props) {
  const { modulo } = await params;
  if (!deckBySlug(modulo)) notFound();
  return <GitDeck slug={modulo} />;
}
