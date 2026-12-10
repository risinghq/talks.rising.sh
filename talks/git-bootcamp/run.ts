// A remark plugin that runs a deck's demo commands at build time, so every
// hash and message on a slide is what git printed. readme.md describes the
// block syntax.

import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { Code, Root, RootContent } from "mdast";
import { visit } from "unist-util-visit";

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
\tui = false
`;

const DATE = "2026-03-02T10:00:00+0000";
const START = "\x1e";
const END = "\x1f";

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

function runSteps(s: Session, steps: Step[], where: string): string {
  const state = join(s.home, ".state", "cwd");
  const script = steps
    .filter((st) => !st.text.startsWith("#"))
    .map((st) => `printf '${START}'\n{ ${st.text}\n} 2>&1\nprintf '${END}%d\\n' "$?"`)
    .concat(`pwd > '${state}'`)
    .join("\n");
  const raw = bash(s, script).toString("utf8");
  s.cwd = readFileSync(state, "utf8").trim();

  const results = raw
    .split(START)
    .slice(1)
    .map((chunk) => {
      // oxlint-disable-next-line no-control-regex -- \x1f is the marker byte in END
      const m = chunk.match(/^([\s\S]*)\x1f(\d+)\n$/);
      if (!m) throw new Error(`${where}: could not read the command output`);
      return { output: m[1], status: Number(m[2]) };
    });

  const lines: string[] = [];
  let k = 0;
  for (const st of steps) {
    if (st.text.startsWith("#")) {
      lines.push(st.text);
      continue;
    }
    const { output, status } = results[k++];
    if (st.fails !== (status !== 0)) {
      const want = st.fails ? "fail" : "succeed";
      throw new Error(`${where}: expected "${st.text}" to ${want}, it exited ${status}:\n${output}`);
    }
    // Bash's PS2 prompt marks a continued line, and the console grammar
    // highlights a line as a command only after a prompt.
    lines.push(
      `$ ${st.text
        .split("\n")
        .map((l) => l.trim())
        .join("\n> ")}`,
    );
    const shown = output.replaceAll(s.home, "~").replace(/\n$/, "");
    if (shown) lines.push(shown);
  }
  return lines.join("\n");
}

const graphLog = (s: Session) =>
  bash(s, "git log --all --topo-order --format='%h %p|%D'").toString("utf8").trim();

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
  return (tree: Root, file: { path?: string }) => {
    let session: Session | undefined;
    try {
      visit(tree, "code", (node: Code, index, parent) => {
        const kind = node.lang === "sh" ? node.meta?.trim() : undefined;
        if (!parent || index === undefined || !kind || !["run", "graph", "bytes"].includes(kind)) return;
        session ??= openSession();
        const where = `${file.path}:${node.position?.start.line}`;
        if (kind === "run") {
          parent.children[index] = {
            type: "code",
            lang: "console",
            value: runSteps(session, parseSteps(node.value), where),
          };
        } else if (kind === "graph") {
          parent.children[index] = jsx("Graph", { log: graphLog(session) });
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
