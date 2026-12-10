// A command and its output in one box: commands are dark, output is grey.
// Slides reach it through a ```console fence (console.ts) or a talk's own
// plugin, which may also mark a line in the color of a lane.

export type Line = { text: string; kind: "cmd" | "out" | "note" | "gap"; lane?: number };

export function Terminal({ lines }: { lines: string }) {
  return (
    <pre className="term">
      <code>
        {(JSON.parse(lines) as Line[]).map(({ text, kind, lane }, k) => (
          <span
            // oxlint-disable-next-line react/no-array-index-key -- the lines never change
            key={k}
            className={lane === undefined ? kind : `${kind} mark lane-${lane % 4}`}
          >
            {text || " "}
          </span>
        ))}
      </code>
    </pre>
  );
}
