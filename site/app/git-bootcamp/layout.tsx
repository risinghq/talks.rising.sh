import type { Metadata } from "next";
import "@slides/deck/mdx.css";
import "@slides/git-bootcamp/git.css";

export const metadata: Metadata = {
  title: "Git bootcamp",
  description: "Git for researchers, from everyday commands to the git source.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
