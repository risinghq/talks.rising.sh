import { briofitos } from "./briofitos";
import { eudicotiledoneas } from "./eudicotiledoneas";
import { helechos } from "./helechos";
import { hongos } from "./hongos";
import { monocotiledoneas } from "./monocotiledoneas";
import type { Topic } from "./types";

export const topics: Topic[] = [hongos, briofitos, helechos, monocotiledoneas, eudicotiledoneas];

export const topicBySlug = (slug: string) => topics.find((t) => t.slug === slug);
