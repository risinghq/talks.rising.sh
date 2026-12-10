// A remark plugin that runs a deck's demo commands at build time, so every
// hash and message on a slide is what git printed. readme.md describes the
// block syntax.

import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { Line } from "@slides/deck/terminal";
import type { Code, Root, RootContent } from "mdast";
import { visit } from "unist-util-visit";
import { place } from "./lanes.ts";

// Fixed identity, dates and settings make the hashes the same on every
// machine that has the same git version.
const gitconfig = `[user]
\tname = Ada Lovelace
\temail = ada@example.org
[init]
\tdefaultBranch = main
[advice]
\tdetachedHead = false
[core]
\tpager = cat
[color]
\tui = always
`;

const DATE = "2026-03-02T10:00:00+0000";
const START = "\x1e";
const END = "\x1f";
const SEP = "\x1d";

// oxlint-disable-next-line no-control-regex -- \x1b starts an SGR sequence
const plain = (text: string) => text.replace(/\x1b\[[\d;]*m/g, "");

type Session = { home: string; cwd: string; env: Record<string, string | undefined> };

function openSession(): Session {
  const home = mkdtempSync(join(tmpdir(), "deck-"));
  writeFileSync(join(home, ".gitconfig"), gitconfig);
  mkdirSync(join(home, ".state"));
  return {
    home,
    cwd: home,
    env: {
      PATH: process.env.PATH,
      HOME: home,
      LC_ALL: "C",
      TZ: "UTC",
      GIT_CONFIG_GLOBAL: join(home, ".gitconfig"),
      GIT_CONFIG_NOSYSTEM: "1",
      GIT_AUTHOR_DATE: DATE,
      GIT_COMMITTER_DATE: DATE,
      GIT_PAGER: "cat",
    },
  };
}

function bash(s: Session, script: string): Buffer {
  return execFileSync("bash", ["-c", script], {
    cwd: s.cwd,
    env: s.env as NodeJS.ProcessEnv,
    maxBuffer: 1 << 24,
  });
}

// One command per line. A line ending in a backslash continues on the next.
// A leading "!" marks a command that must fail. Comment lines are shown and
// not run.
type Step = { text: string; fails: boolean };

function parseSteps(body: string): Step[] {
  const steps: Step[] = [];
  let pending = "";
  for (const line of body.split("\n")) {
    pending = pending ? `${pending}\n${line}` : line;
    if (line.endsWith("\\")) continue;
    const text = pending.trim();
    pending = "";
    if (!text) continue;
    const fails = text.startsWith("!");
    steps.push({ text: fails ? text.slice(1).trimStart() : text, fails });
  }
  return steps;
}

function runSteps(s: Session, steps: Step[], where: string): Line[] {
  const state = join(s.home, ".state", "cwd");
  const script = steps
    .filter((st) => !st.text.startsWith("#"))
    .map((st) => `printf '${START}%s${SEP}' "$PWD"\n{ ${st.text}\n} 2>&1\nprintf '${END}%d\\n' "$?"`)
    .concat(`pwd > '${state}'`)
    .join("\n");
  const raw = bash(s, script).toString("utf8");
  s.cwd = readFileSync(state, "utf8").trim();

  const results = raw
    .split(START)
    .slice(1)
    .map((chunk) => {
      // oxlint-disable-next-line no-control-regex -- the marker bytes SEP and END
      const m = chunk.match(/^([^\x1d]*)\x1d([\s\S]*)\x1f(\d+)\n$/);
      if (!m) throw new Error(`${where}: could not read the command output`);
      return { cwd: m[1], output: m[2], status: Number(m[3]) };
    });

  const lines: Line[] = [];
  let k = 0;
  for (const st of steps) {
    if (st.text.startsWith("#")) {
      lines.push({ text: st.text, kind: "note" });
      continue;
    }
    const { cwd, output, status } = results[k++];
    if (st.fails !== (status !== 0)) {
      const want = st.fails ? "fail" : "succeed";
      throw new Error(`${where}: expected "${st.text}" to ${want}, it exited ${status}:\n${output}`);
    }
    // The first line follows bash's `user@host:dir` prompt, a continued one PS2.
    const prompt = { host: "ada@lab", dir: cwd.replace(s.home, "~") };
    st.text.split("\n").forEach((l, n) => {
      lines.push(
        n === 0 ? { text: `$ ${l.trim()}`, kind: "cmd", prompt } : { text: `> ${l.trim()}`, kind: "cmd" },
      );
    });
    const shown = output.replaceAll(s.home, "~").replace(/\n$/, "");
    if (shown) for (const text of shown.split("\n")) lines.push({ text, kind: "out" });
  }
  return lines;
}

const graphLog = (s: Session) =>
  bash(s, "git log --all --topo-order --format='%h %p|%D'").toString("utf8").trim();

// `omit` drops output lines, leaving one gap line for each run of them. `mark`
// picks the lines the slide is about; one that names a commit takes the color
// of that commit's lane in the graph, and any other takes lane 0.
function select(s: Session, lines: Line[], { omit, mark }: Options, where: string): Line[] {
  const kept: Line[] = [];
  for (const line of lines) {
    if (!(line.kind === "out" && omit?.test(plain(line.text)))) kept.push(line);
    else if (kept.at(-1)?.kind !== "gap") kept.push({ text: "…", kind: "gap" });
  }
  if (omit && !kept.some((l) => l.kind === "gap"))
    throw new Error(`${where}: omit=${omit.source} matches no output`);
  if (!mark) return kept;
  const marked = kept.filter((l) => l.kind !== "gap" && mark.test(plain(l.text)));
  if (marked.length === 0) throw new Error(`${where}: mark=${mark.source} matches no line`);
  const { lane } = place(graphLog(s));
  for (const line of marked) {
    const hashes = plain(line.text).match(/\b[0-9a-f]{7,40}\b/g) ?? [];
    const named = [...lane.keys()].find((id) => hashes.some((h) => h.startsWith(id)));
    line.lane = named === undefined ? 0 : lane.get(named);
  }
  return kept;
}

type Options = { omit?: RegExp; mark?: RegExp };

// The info string after `sh`: the kind of block, then for `run` any
// `mark="…"` and `omit="…"` regular expressions.
function parseMeta(meta: string) {
  const [kind] = meta.split(/\s+/, 1);
  const options: Options = {};
  for (const [, key, source] of meta.matchAll(/(mark|omit)="([^"]*)"/g))
    options[key as keyof Options] = new RegExp(source);
  return { kind, options };
}

// The bytes git hashes for an object: "<type> <size>\0" and the content.
function objectHex(s: Session, rev: string): string {
  const type = bash(s, `git cat-file -t '${rev}'`).toString("utf8").trim();
  const body = bash(s, `git cat-file ${type} '${rev}'`);
  return Buffer.concat([Buffer.from(`${type} ${body.length}\0`), body]).toString("hex");
}

const jsx = (name: string, attrs: Record<string, string>): RootContent =>
  ({
    type: "mdxJsxFlowElement",
    name,
    attributes: Object.entries(attrs).map(([key, value]) => ({ type: "mdxJsxAttribute", name: key, value })),
    children: [],
  }) as unknown as RootContent;

export default function remarkRun() {
  return (tree: Root, file: { path?: string; value?: unknown }) => {
    const source = String(file.value);
    let session: Session | undefined;
    try {
      visit(tree, "code", (node: Code, index, parent) => {
        if (node.lang !== "sh" || !node.meta || !parent || index === undefined) return;
        // `node.meta` has lost its backslashes to Markdown escaping, and the
        // regular expressions need them, so read the fence line as written.
        const fence = source.slice(node.position?.start.offset).split("\n", 1)[0];
        const { kind, options } = parseMeta(fence.replace(/^\W*sh\s+/, ""));
        if (!["run", "graph", "bytes"].includes(kind)) return;
        session ??= openSession();
        const where = `${file.path}:${node.position?.start.line}`;
        if (kind === "run") {
          const lines = select(session, runSteps(session, parseSteps(node.value), where), options, where);
          parent.children[index] = jsx("Terminal", { lines: JSON.stringify(lines) });
        } else if (kind === "graph") {
          const graph = jsx("Graph", { log: graphLog(session) });
          // A graph that follows its commands is shown above them: the picture
          // first, in the same place on every slide, then how it was made.
          const before = parent.children[index - 1];
          if (before?.type === "mdxJsxFlowElement" && before.name === "Terminal")
            parent.children.splice(index - 1, 2, graph, before);
          else parent.children[index] = graph;
        } else {
          const rev = node.value.trim();
          parent.children[index] = jsx("Bytes", { hex: objectHex(session, rev), label: rev });
        }
      });
    } finally {
      if (session) rmSync(session.home, { recursive: true, force: true });
    }
  };
}
