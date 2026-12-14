"use client";

import { Eyebrow, Foot } from "@slides/deck";
import type { CSSProperties } from "react";
import type { Table, Topic } from "./topics/types";

// `--i` orders the headings' reveal and `--r` the rows', both in theme.css.
const turn = (vars: { "--i"?: number; "--r"?: number }) => vars as CSSProperties;

export function Rich({ text }: { text: string }) {
  return <>{text.split("**").map((part, k) => (k % 2 ? <strong key={k}>{part}</strong> : part))}</>;
}

function Grid({ table }: { table: Table }) {
  const { bands, cols, rows } = table;
  return (
    <div
      className="cmp"
      data-focus
      data-focus-margin={24}
      data-n={cols.length}
      data-tone={table.tone}
      style={{
        gridTemplateColumns: `var(--label-w) repeat(${cols.length}, minmax(0, 1fr))`,
        gridTemplateRows: `auto auto repeat(${rows.length}, 1fr)`,
      }}
    >
      <div className="cmp-corner" />
      {bands.map((b, k) => (
        <div
          key={b.name}
          className={`cmp-band band-${k % 2}`}
          style={{ gridColumn: `span ${b.span}`, ...turn({ "--i": 1 + k }) }}
        >
          {b.name} {b.sub && <em>({b.sub})</em>}
        </div>
      ))}
      <div className="cmp-head cmp-label">Característica</div>
      {cols.map((g, c) => (
        <div key={g.name} className="cmp-head" style={turn({ "--i": 2 + c })}>
          <img src={g.img.src} alt={g.name} />
          <span>
            <b>{g.name}</b>
            <small>{g.example}</small>
          </span>
        </div>
      ))}
      {rows.map((row, r) => (
        <div key={row.label} className="cmp-row" style={turn({ "--r": r })}>
          <div className="cmp-label">{row.label}</div>
          {row.cells.map(([text, span], k) => (
            <div
              key={k}
              className={span > 1 ? "cmp-cell shared" : "cmp-cell"}
              style={{ gridColumn: `span ${span}` }}
            >
              <span>
                <Rich text={text} />
              </span>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

// A slide that compares one of the topic's tables, by its id.
export function Compare({ topic, table: id }: { topic: Topic; table: string }) {
  const table = topic.tables.find((t) => t.id === id);
  if (!table) throw new Error(`${topic.slug} has no table "${id}"`);
  return (
    <>
      <div className="cmp-top stack">
        <Eyebrow>Cuadro comparativo · {topic.name}</Eyebrow>
        <h2 className="cmp-title">{table.title}</h2>
      </div>
      <Grid table={table} />
      <Foot
        left={table.foot ?? "Celdas unidas: rasgo compartido"}
        right={`Diversidad Vegetal · ${topic.clase}`}
      />
    </>
  );
}
