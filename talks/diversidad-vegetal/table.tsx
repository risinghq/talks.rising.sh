"use client";

import { Eyebrow, Foot, type Slide } from "@slides/deck";
import type { CSSProperties } from "react";
import type { Table, Topic } from "./topics/types";

// `--i` orders the headings' reveal and `--r` the rows', both in theme.css.
const turn = (vars: { "--i"?: number; "--r"?: number }) => vars as CSSProperties;

function Rich({ text }: { text: string }) {
  return <>{text.split("**").map((part, k) => (k % 2 ? <strong key={k}>{part}</strong> : part))}</>;
}

function Grid({ table }: { table: Table }) {
  const { bands, cols, rows } = table;
  return (
    <div
      className="cmp"
      data-n={cols.length}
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

export function topicSlides(topic: Topic): Slide[] {
  return topic.tables.map((table) => ({
    id: table.id,
    className: `cmp-slide${table.tone ? ` tone-${table.tone}` : ""}`,
    notes: table.notes,
    render: () => (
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
    ),
  }));
}
