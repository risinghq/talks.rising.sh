import { type RefObject, useLayoutEffect } from "react";

// The stage a focused diagram fills, and how far it may grow.
const WIDTH = 1600;
const HEIGHT = 900;
const MARGIN = 80;
const MOST = 2.5;

// While `focused`, moves the slide's `data-focus` element to the middle of the
// stage and scales it up; styles.css hides the rest of the slide.
export function useFocus(slide: RefObject<HTMLElement | null>, focused: boolean) {
  useLayoutEffect(() => {
    const el = slide.current?.querySelector<SVGElement | HTMLElement>("[data-focus]");
    if (!focused || !slide.current || !el) return;
    // A chart that nearly fills its slide asks for a thinner margin.
    const margin = Number(el.dataset.focusMargin ?? MARGIN);
    const frame = slide.current.getBoundingClientRect();
    const box = el.getBoundingClientRect();
    // Screen pixels per stage pixel.
    const unit = frame.width / WIDTH;
    const width = box.width / unit;
    const height = box.height / unit;
    const scale = Math.min((WIDTH - 2 * margin) / width, (HEIGHT - 2 * margin) / height, MOST);
    const x = WIDTH / 2 - (box.left - frame.left) / unit - width / 2;
    const y = HEIGHT / 2 - (box.top - frame.top) / unit - height / 2;
    el.style.transform = `translate(${x}px, ${y}px) scale(${scale})`;
    return () => {
      el.style.transform = "";
    };
  }, [slide, focused]);
}
