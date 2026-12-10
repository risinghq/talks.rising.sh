// The commands of an `sh run` block and what they printed (run.ts). Commands
// are dark, output is grey, and a marked line takes the color of the lane of
// the commit it names.

import type { Line } from "./run";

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
