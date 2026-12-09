import type { Theme } from "@slides/deck/themes";

// The home page lists these in order. The theme colors the card's preview; a
// talk's deck sets its own theme.
type Talk = { href: string; tag: string; name: string; summary: string; theme: Theme; external?: boolean };

export const talks: Talk[] = [
  {
    href: "/deploy-django/",
    tag: "Taller",
    name: "Deploy en la nube",
    summary: "Django en AWS con Docker, Terraform y nginx.",
    theme: "indigo",
  },
  {
    href: "/diversidad-vegetal/",
    tag: "UNMSM",
    name: "Diversidad Vegetal",
    summary: "Cuadros comparativos de hongos y líquenes, briofitos y helechos.",
    theme: "herbario",
  },
  {
    href: "https://totallynotdavid.github.io/git-bootcamp/",
    tag: "Curso",
    name: "Git bootcamp",
    summary: "Git para investigadores, del uso diario al código fuente de git. En inglés.",
    theme: "carbon",
    external: true,
  },
];
