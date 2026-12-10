"use client";

import type { ReactNode } from "react";

export type Slide = {
  id: string;
  dark?: boolean;
  notes: ReactNode;
  speaker?: string;
  render: (n: string) => ReactNode;
  // Slides of one group share a topic. A cover or full-slide layout has none.
  group?: number;
  // The slide holds something that moves between slides; see carry.ts.
  morph?: boolean;
};

// How the deck goes from one slide to another: `section` swaps the whole
// slide, `topic` keeps what both share still, and `morph` also moves what both
// draw.
export function transition(from: Slide, to: Slide): "section" | "topic" | "morph" {
  if (to.group === undefined || from.group !== to.group) return "section";
  return from.morph && to.morph ? "morph" : "topic";
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <div className="eyebrow">
      <i />
      {children}
    </div>
  );
}

export function Foot({ left, right }: { left?: ReactNode; right?: ReactNode }) {
  return (
    <div className="foot">
      <span>{left}</span>
      <span>{right}</span>
    </div>
  );
}
