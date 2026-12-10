// A commit graph, drawn left to right from oldest to newest. `log` holds one
// commit per line, newest first, in the format of
// `git log --all --topo-order --format='%h %p|%D'`: the commit, its parents,
// then a bar and its refs. A hand-written graph uses the same format:
//
//   C B | HEAD -> main
//   B A
//   A

type Commit = { id: string; parents: string[]; refs: string[] };

function parse(log: string): Commit[] {
  return log
    .trim()
    .split("\n")
    .filter((line) => line.trim())
    .map((line) => {
      const [ids, refs = ""] = line.split("|");
      const [id, ...parents] = ids.trim().split(/\s+/);
      const names = refs
        .split(",")
        .map((r) => r.trim().replace("->", "→"))
        .filter(Boolean);
      return { id, parents, refs: names };
    });
}

// Each commit takes the lane a child reserved for it, or the first free lane.
// A commit reserves its own lane for its first parent and a free lane for each
// other parent, as `git log --graph` does. A parent two children reserve
// keeps the lower lane. Lane 0 starts reserved for HEAD, so
// the checked-out branch is the straight line whatever order the log has.
function lanes(commits: Commit[]): Map<string, number> {
  const lane = new Map<string, number>();
  const head = commits.find((c) => c.refs.some((r) => r === "HEAD" || r.startsWith("HEAD →")));
  const waiting: (string | undefined)[] = head ? [head.id] : [];
  const free = () => {
    const k = waiting.indexOf(undefined);
    return k === -1 ? waiting.length : k;
  };
  for (const c of commits) {
    let k = waiting.indexOf(c.id);
    if (k === -1) k = free();
    for (let j = 0; j < waiting.length; j++) if (waiting[j] === c.id) waiting[j] = undefined;
    lane.set(c.id, k);
    c.parents.forEach((p, n) => {
      const j = waiting.indexOf(p);
      if (n === 0 && (j === -1 || j > k)) {
        if (j !== -1) waiting[j] = undefined;
        waiting[k] = p;
      } else if (j === -1) waiting[free()] = p;
    });
  }
  return lane;
}

// Sizes in stage pixels. The id sits under its node. Refs of lane 0 stack
// above the node and refs of the other lanes stack under the id, so a label
// never lands on the lane above.
const COL = 190;
const R = 22;
const ID = R + 32;
const LABEL = 34;
const PAD = 100;

export function Graph({ log }: { log: string }) {
  const commits = parse(log);
  const lane = lanes(commits);
  const n = commits.length;
  const laneOf = (c: Commit) => lane.get(c.id) ?? 0;
  const refsIn = (inLane0: boolean) =>
    Math.max(0, ...commits.filter((c) => (laneOf(c) === 0) === inLane0).map((c) => c.refs.length));
  const below = refsIn(false);
  const row = ID + 28 + below * LABEL + R + 24;
  const top = R + 24 + refsIn(true) * LABEL;
  const lastLane = Math.max(0, ...lane.values());
  const pos = new Map(
    commits.map((c, k) => [c.id, { x: PAD + (n - 1 - k) * COL, y: top + laneOf(c) * row }]),
  );
  const width = PAD * 2 + (n - 1) * COL;
  const height = top + lastLane * row + ID + 12 + (lastLane > 0 ? below * LABEL : 0);

  return (
    <svg
      className="graph"
      width={width}
      height={height}
      preserveAspectRatio="xMinYMid meet"
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label="commit graph"
    >
      {commits.flatMap((c) =>
        c.parents.flatMap((p) => {
          const a = pos.get(c.id);
          const b = pos.get(p);
          if (!a || !b) return [];
          // An edge between lanes bends within one column of its upper end, so
          // it runs straight past the labels of the commits in between.
          const bendAtParent = b.y <= a.y;
          const x0 = bendAtParent ? b.x : a.x - COL;
          const mid = x0 + COL / 2;
          const d =
            a.y === b.y
              ? `M${b.x},${b.y} L${a.x},${a.y}`
              : `M${b.x},${b.y} L${x0},${b.y} C${mid},${b.y} ${mid},${a.y} ${x0 + COL},${a.y} L${a.x},${a.y}`;
          return [<path key={`${c.id}-${p}`} className="edge" d={d} />];
        }),
      )}
      {commits.map((c) => {
        const { x, y } = pos.get(c.id) ?? { x: 0, y: 0 };
        return (
          <g key={c.id}>
            <circle className={`node lane-${(lane.get(c.id) ?? 0) % 4}`} cx={x} cy={y} r={R} />
            <text className="id" x={x} y={y + ID}>
              {c.id}
            </text>
            {c.refs.map((ref, k) => (
              <text
                key={ref}
                className={ref.startsWith("HEAD") ? "ref head" : "ref"}
                x={x}
                y={laneOf(c) === 0 ? y - R - 16 - k * LABEL : y + ID + (k + 1) * LABEL}
              >
                {ref}
              </text>
            ))}
          </g>
        );
      })}
    </svg>
  );
}
