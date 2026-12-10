import { useCallback, useEffect, useRef, useState } from "react";

// A deck and its presenter window show the same slide: each window sends its
// own moves over a BroadcastChannel named for the page. Only a local action
// broadcasts, so two windows never echo each other's moves back.
type Message = { type: "go"; index: number; focus: boolean } | { type: "hello" };

// A slide's diagram that can take over the slide carries `data-focus`; see
// focus.ts. This finds one on the slide a window shows, not on the next one.
const TARGET = ":is(.screen, .current) [data-focus]";

const fromHash = (count: number) => {
  const n = Number.parseInt(location.hash.slice(1), 10);
  return n > 0 ? Math.min(count, n) - 1 : 0;
};

export function useNav(count: number) {
  // Null until the hash is read, so the address keeps its slide until then.
  // The slide, the direction of the last move and the slide it left. Whether
  // the slide's diagram has the focus is apart: every move ends it.
  const [state, setState] = useState<[number, number, number] | null>(null);
  const [index, dir, from] = state ?? [0, 0, 0];
  const [focus, setFocus] = useState(false);
  const current = useRef({ index, focus });
  useEffect(() => {
    current.current = { index, focus };
  }, [index, focus]);
  const channel = useRef<BroadcastChannel | null>(null);

  const show = useCallback(
    (next: number, focused: boolean) => {
      setFocus(focused);
      setState((s) => {
        const [cur, d, left] = s ?? [0, 0, 0];
        const n = Math.max(0, Math.min(count - 1, next));
        return n === cur ? [cur, d, left] : [n, n > cur ? 1 : -1, cur];
      });
    },
    [count],
  );

  const send = useCallback(
    (next: number, focused: boolean) => {
      const n = Math.max(0, Math.min(count - 1, next));
      show(n, focused);
      channel.current?.postMessage({ type: "go", index: n, focus: focused } satisfies Message);
    },
    [count, show],
  );

  const go = useCallback((next: number) => send(next, false), [send]);

  const toggleFocus = useCallback(() => {
    const { index: at, focus: focused } = current.current;
    if (focused || document.querySelector(TARGET)) send(at, !focused);
  }, [send]);

  // The hash is read after hydration, so the server and the first client
  // render agree on slide one. That first jump has direction 0, which the deck
  // shows with no transition. A typed hash or an agenda link moves the deck;
  // replaceState below fires no hashchange, so this does not loop.
  useEffect(() => {
    // oxlint-disable-next-line react/set-state-in-effect -- the hash exists only in the browser
    setState([fromHash(count), 0, 0]);
    const onHash = () => go(fromHash(count));
    addEventListener("hashchange", onHash);
    return () => removeEventListener("hashchange", onHash);
  }, [count, go]);

  useEffect(() => {
    if (state) history.replaceState(null, "", `${location.search}#${state[0] + 1}`);
  }, [state]);

  useEffect(() => {
    const ch = new BroadcastChannel(`deck:${location.pathname}`);
    channel.current = ch;
    ch.addEventListener("message", (e: MessageEvent<Message>) => {
      if (e.data.type === "go") show(e.data.index, e.data.focus);
      else ch.postMessage({ type: "go", ...current.current } satisfies Message);
    });
    ch.postMessage({ type: "hello" } satisfies Message);
    return () => ch.close();
  }, [show]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      const at = current.current.index;
      if (["ArrowRight", "ArrowDown", " ", "PageDown", "Enter"].includes(e.key)) go(at + 1);
      else if (["ArrowLeft", "ArrowUp", "PageUp", "Backspace"].includes(e.key)) go(at - 1);
      else if (e.key.toLowerCase() === "z") toggleFocus();
      else if (e.key === "Escape" && current.current.focus) toggleFocus();
      else if (e.key === "Home") go(0);
      else if (e.key === "End") go(count - 1);
      else return;
      e.preventDefault();
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [count, go, toggleFocus]);

  return { index, dir, from, focus, go, toggleFocus };
}
