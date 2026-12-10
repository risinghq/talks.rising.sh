import { useCallback, useEffect, useRef, useState } from "react";

// A deck and its presenter window show the same slide: each window sends its
// own moves over a BroadcastChannel named for the page. Only a local action
// broadcasts, so two windows never echo each other's moves back.
type Message = { type: "go"; index: number } | { type: "hello" };

const fromHash = (count: number) => {
  const n = Number.parseInt(location.hash.slice(1), 10);
  return n > 0 ? Math.min(count, n) - 1 : 0;
};

export function useNav(count: number) {
  // Null until the hash is read, so the address keeps its slide until then.
  // The slide, the direction of the last move and the slide it left.
  const [state, setState] = useState<[number, number, number] | null>(null);
  const [index, dir, from] = state ?? [0, 0, 0];
  const current = useRef(index);
  useEffect(() => {
    current.current = index;
  }, [index]);
  const channel = useRef<BroadcastChannel | null>(null);

  const show = useCallback(
    (next: number) =>
      setState((s) => {
        const [cur, d, left] = s ?? [0, 0, 0];
        const n = Math.max(0, Math.min(count - 1, next));
        return n === cur ? [cur, d, left] : [n, n > cur ? 1 : -1, cur];
      }),
    [count],
  );

  const go = useCallback(
    (next: number) => {
      const n = Math.max(0, Math.min(count - 1, next));
      show(n);
      channel.current?.postMessage({ type: "go", index: n } satisfies Message);
    },
    [count, show],
  );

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
      if (e.data.type === "go") show(e.data.index);
      else ch.postMessage({ type: "go", index: current.current } satisfies Message);
    });
    ch.postMessage({ type: "hello" } satisfies Message);
    return () => ch.close();
  }, [show]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      if (["ArrowRight", "ArrowDown", " ", "PageDown", "Enter"].includes(e.key)) go(current.current + 1);
      else if (["ArrowLeft", "ArrowUp", "PageUp", "Backspace"].includes(e.key)) go(current.current - 1);
      else if (e.key === "Home") go(0);
      else if (e.key === "End") go(count - 1);
      else return;
      e.preventDefault();
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [count, go]);

  return { index, dir, from, go };
}
