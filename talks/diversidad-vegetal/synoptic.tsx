"use client";

import { Eyebrow, Foot } from "@slides/deck";
import { Rich } from "./table";
import type { Node, Topic } from "./topics/types";

function Box({ node, depth }: { node: Node; depth: number }) {
  return (
    <div className={`syn-box d${Math.min(depth, 2)}${node.kids ? "" : " leaf"}`}>
      {node.img && <img src={node.img.src} alt={node.name} />}
      <span>
        <b>{node.name}</b>
        {node.note && (
          <small>
            <Rich text={node.note} />
          </small>
        )}
      </span>
    </div>
  );
}

function Branch({ node, depth }: { node: Node; depth: number }) {
  return (
    <div className="syn-node">
      <Box node={node} depth={depth} />
      {node.kids && (
        <div className="syn-kids" {...(depth === 0 && { "data-focus": "", "data-focus-margin": 24 })}>
          {node.kids.map((kid) => (
            <div key={kid.name} className="syn-kid">
              <Branch node={kid} depth={depth + 1} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// A slide that draws one of the topic's synoptic charts, by its id.
export function Synoptic({ topic, tree: id }: { topic: Topic; tree: string }) {
  const tree = topic.trees?.find((t) => t.id === id);
  if (!tree) throw new Error(`${topic.slug} has no tree "${id}"`);
  return (
    <>
      <div className="cmp-top stack">
        <Eyebrow>Cuadro sinóptico · {topic.name}</Eyebrow>
        <h2 className="cmp-title">{tree.title}</h2>
      </div>
      <div className="syn">
        <Branch node={tree.root} depth={0} />
      </div>
      <Foot
        left={tree.foot ?? "Clase y referencias botánicas"}
        right={`Diversidad Vegetal · ${topic.clase}`}
      />
    </>
  );
}
