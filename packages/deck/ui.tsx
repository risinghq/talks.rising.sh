"use client";

import type { ReactNode } from "react";

export type Slide = {
  id: string;
  dark?: boolean;
  className?: string;
  notes: ReactNode;
  speaker?: string;
  render: (n: string) => ReactNode;
};

export function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <div className="eyebrow">
      <i />
      {children}
    </div>
  );
}

export function Foot({ left, right }: { left: ReactNode; right?: ReactNode }) {
  return (
    <div className="foot">
      <span>{left}</span>
      <span>{right}</span>
    </div>
  );
}
