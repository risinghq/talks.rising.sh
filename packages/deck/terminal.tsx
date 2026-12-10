// A terminal session as the shell shows it, with no drawn window. Slides reach
// it through a ```console fence (console.ts) or a talk's own plugin, which may
// keep the colors a program printed (SGR codes in `text`), name the prompt a
// command was typed at and mark a line in the color of a lane.

export type Line = {
  text: string;
  kind: "cmd" | "out" | "note" | "gap";
  lane?: number;
  prompt?: { host: string; dir: string };
};

// An SGR sequence sets bold (1) and the eight foreground colors (30 to 37);
// 0, or no number, resets both. Other numbers are ignored.
function colored(text: string) {
  // oxlint-disable-next-line no-control-regex -- \x1b starts an SGR sequence
  const parts = text.split(/\x1b\[([\d;]*)m/);
  let bold = false;
  let color = "";
  return parts.map((part, k) => {
    if (k % 2) {
      for (const code of part.split(";").map(Number)) {
        if (code === 0) [bold, color] = [false, ""];
        else if (code === 1) bold = true;
        else if (code >= 30 && code <= 37) color = `c${code}`;
      }
      return null;
    }
    const style = [bold && "b", color].filter(Boolean).join(" ");
    return style && part ? (
      // oxlint-disable-next-line react/no-array-index-key -- the lines never change
      <em key={k} className={style}>
        {part}
      </em>
    ) : (
      part
    );
  });
}

export function Terminal({ lines }: { lines: string }) {
  return (
    <pre className="term">
      <code>
        {(JSON.parse(lines) as Line[]).map(({ text, kind, lane, prompt }, k) => (
          <span
            // oxlint-disable-next-line react/no-array-index-key -- the lines never change
            key={k}
            className={lane === undefined ? kind : `${kind} mark lane-${lane % 4}`}
          >
            {prompt && (
              <>
                <em className="b c32">{prompt.host}</em>:<em className="b c34">{prompt.dir}</em>
              </>
            )}
            {colored(text || " ")}
          </span>
        ))}
      </code>
    </pre>
  );
}
