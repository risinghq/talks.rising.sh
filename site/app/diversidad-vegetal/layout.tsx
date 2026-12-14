import type { Metadata } from "next";
import "@talks/diversidad-vegetal/theme.css";
import "@talks/diversidad-vegetal/synoptic.css";

export const metadata: Metadata = {
  title: "Diversidad Vegetal · Cuadros comparativos",
  description: "Cuadros comparativos y sinópticos de hongos, briofitos, helechos y angiospermas.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
