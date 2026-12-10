// A commit graph, drawn left to right from oldest to newest. `log` holds one
// commit per line, newest first, in the format of
// `git log --all --topo-order --format='%h %p|%D'`: the commit, its parents,
// then a bar and its refs. A hand-written graph uses the same format:
//
//   C B | HEAD -> main
//   B A
//   A

import { type Carry, useCarry } from "@slides/deck";
import { useRef } from "react";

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

type Point = { x: number; y: number };
type Dot = Point & { lane: number };
type Label = Point & { text: string };
// What one graph draws: commits by hash, refs by name, and child-parent edges.
type Scene = { dots: Record<string, Dot>; labels: Record<string, Label>; links: [string, string][] };

// A commit's column is its distance from the first commit. A commit's parents
// never change, so a later slide never moves it sideways, and two commits made
// from one base share a column.
function columns(commits: Commit[]): Map<string, number> {
  const column = new Map<string, number>();
  for (const c of commits.toReversed())
    column.set(c.id, Math.max(0, ...c.parents.map((p) => (column.get(p) ?? -1) + 1)));
  return column;
}

function layout(log: string) {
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

  const laneOf = (c: Commit) => lane.get(c.id) ?? 0;
  const refsIn = (inLane0: boolean) =>
    Math.max(0, ...commits.filter((c) => (laneOf(c) === 0) === inLane0).map((c) => c.refs.length));
  const below = refsIn(false);
  const row = ID + 28 + below * LABEL + R + 24;
  const top = R + 24 + refsIn(true) * LABEL;
  const lastLane = Math.max(0, ...lane.values());

  const scene: Scene = { dots: {}, labels: {}, links: [] };
  for (const c of commits) {
    const x = PAD + (column.get(c.id) ?? 0) * COL;
    const y = top + laneOf(c) * row;
    scene.dots[c.id] = { x, y, lane: laneOf(c) };
    c.refs.forEach((ref, k) => {
      scene.labels[ref.replace("HEAD → ", "")] = {
        x,
        y: laneOf(c) === 0 ? y - R - 16 - k * LABEL : y + ID + (k + 1) * LABEL,
        text: ref,
      };
    });
    for (const p of c.parents) scene.links.push([c.id, p]);
  }
  return {
    scene,
    width: PAD * 2 + Math.max(0, ...column.values()) * COL,
    height: top + lastLane * row + ID + 12 + (lastLane > 0 ? below * LABEL : 0),
  };
}

function edge(a: Point, b: Point): string {
  if (a.y === b.y) return `M${b.x},${b.y} L${a.x},${a.y}`;
  // An edge between lanes bends within one column of its upper end, so it runs
  // straight past the labels of the commits in between.
  const x0 = b.y <= a.y ? b.x : a.x - COL;
  const mid = x0 + COL / 2;
  return `M${b.x},${b.y} L${x0},${b.y} C${mid},${b.y} ${mid},${a.y} ${x0 + COL},${a.y} L${a.x},${a.y}`;
}

// One moment of the move from the previous slide's graph to this one. Shared
// commits and refs travel, new edges draw and then their commit appears, and
// what is gone fades out. With no previous graph this is the finished drawing.
function frame(scene: Scene, carry: Carry<Scene> | null) {
  const t = carry?.t ?? 1;
  const late = Math.max(0, (t - 0.4) / 0.6);

  const merge = <P extends Point>(now: Record<string, P>, old: Record<string, P> = {}) => {
    const shown: Record<string, P & { opacity: number }> = {};
    // The old positions, in this drawing's coordinates.
    const moved = (p: P): P => {
      const { x, y } = carry ? carry.at.transformPoint(p) : p;
      return { ...p, x, y };
    };
    for (const [key, p] of Object.entries(old)) shown[key] = { ...moved(p), opacity: 1 - t };
    for (const [key, p] of Object.entries(now)) {
      const from = shown[key];
      shown[key] = from
        ? { ...p, x: from.x + (p.x - from.x) * t, y: from.y + (p.y - from.y) * t, opacity: 1 }
        : { ...p, opacity: carry ? late : 1 };
    }
    return shown;
  };

  const before = new Set(carry?.scene.links.map(String));
  const after = new Set(scene.links.map(String));
  const gone = (carry?.scene.links ?? []).filter((l) => !after.has(String(l)));
  const links = [
    ...gone.map((ends) => ({ ends, opacity: 1 - t, drawn: 1 })),
    ...scene.links.map((ends) => ({
      ends,
      opacity: 1,
      drawn: !carry || before.has(String(ends)) ? 1 : Math.min(1, t / 0.6),
    })),
  ];

  return {
    dots: merge(scene.dots, carry?.scene.dots),
    labels: merge(scene.labels, carry?.scene.labels),
    links,
  };
}

export function Graph({ log }: { log: string }) {
  const ref = useRef<SVGSVGElement>(null);
  const { scene, width, height } = layout(log);
  const { dots, labels, links } = frame(scene, useCarry<Scene>(ref));

  return (
    <svg
      ref={ref}
      className="graph"
      data-scene={JSON.stringify(scene)}
      width={width}
      height={height}
      preserveAspectRatio="xMinYMid meet"
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label="commit graph"
    >
      {links.map(({ ends: [child, parent], opacity, drawn }) => {
        const a = dots[child];
        const b = dots[parent];
        if (!a || !b) return null;
        return (
          <path
            key={`${child}-${parent}`}
            className="edge"
            d={edge(a, b)}
            opacity={opacity}
            {...(drawn < 1 && { pathLength: 1, strokeDasharray: 1, strokeDashoffset: 1 - drawn })}
          />
        );
      })}
      {Object.entries(dots).map(([id, { x, y, lane, opacity }]) => (
        <g key={id} opacity={opacity}>
          <circle className={`node lane-${lane % 4}`} cx={x} cy={y} r={R} />
          <text className="id" x={x} y={y + ID}>
            {id}
          </text>
        </g>
      ))}
      {Object.entries(labels).map(([name, { x, y, text, opacity }]) => (
        <text
          key={name}
          className={text.startsWith("HEAD") ? "ref head" : "ref"}
          x={x}
          y={y}
          opacity={opacity}
        >
          {text}
        </text>
      ))}
    </svg>
  );
}
