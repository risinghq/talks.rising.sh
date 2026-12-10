"use client";

import { animate } from "motion";
import { type RefObject, useLayoutEffect, useState } from "react";
import { EASE } from "./motion";

export type Carry<T> = {
  // What the previous slide drew, and the matrix from its coordinates to ours.
  scene: T;
  at: DOMMatrix;
  // The progress of the move, 0 to 1.
  t: number;
};

// On a `morph` slide change an SVG that both slides draw continues from where
// the previous one stood. Each such SVG keeps what it drew, as JSON, in
// `data-scene`. The previous slide is still in the DOM while this one mounts.
export function useCarry<T>(ref: RefObject<SVGSVGElement | null>): Carry<T> | null {
  const [carry, setCarry] = useState<Carry<T> | null>(null);

  useLayoutEffect(() => {
    const svg = ref.current;
    const stage = svg?.closest(".layer.morph")?.parentElement;
    if (!svg || !stage || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const all = [...stage.querySelectorAll<SVGSVGElement>("svg[data-scene]")];
    const old = all.find((o) => o !== svg);
    const from = old?.getScreenCTM();
    const to = svg.getScreenCTM();
    if (!old?.dataset.scene || !from || !to) return;
    // getScreenCTM returns an SVGMatrix, which cannot transform a point.
    const at = DOMMatrix.fromMatrix(to.inverse().multiply(from));
    const start = { scene: JSON.parse(old.dataset.scene) as T, at, t: 0 };
    // oxlint-disable-next-line react/set-state-in-effect -- the old place exists only in the DOM
    setCarry(start);
    const move = animate(0, 1, { duration: 0.7, ease: EASE, onUpdate: (t) => setCarry({ ...start, t }) });
    return () => move.stop();
  }, [ref]);

  return carry;
}
