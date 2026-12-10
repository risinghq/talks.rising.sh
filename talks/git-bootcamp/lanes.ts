// Where each commit of a log sits: its lane and its column. graph.tsx draws
// from this at run time and run.ts colors marked terminal lines with it at
// build time.

export type Commit = { id: string; parents: string[]; refs: string[] };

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

// A commit's column is its distance from the first commit. A commit's parents
// never change, so a later slide never moves it sideways, and two commits made
// from one base share a column.
function columns(commits: Commit[]): Map<string, number> {
  const column = new Map<string, number>();
  for (const c of commits.toReversed())
    column.set(c.id, Math.max(0, ...c.parents.map((p) => (column.get(p) ?? -1) + 1)));
  return column;
}

export function place(log: string) {
  const commits = parse(log);
  const lane = lanes(commits);
  const column = columns(commits);
  // Two commits of one lane and column would cover each other.
  const taken = new Set<string>();
  for (const c of commits.toReversed()) {
    let k = lane.get(c.id) ?? 0;
    while (taken.has(`${k},${column.get(c.id)}`)) k++;
    lane.set(c.id, k);
    taken.add(`${k},${column.get(c.id)}`);
  }
  return { commits, lane, column };
}
