"use client";

import type { MDXComponents, MDXContent } from "mdx/types";
import { Children, cloneElement, Fragment, isValidElement, type ReactElement, type ReactNode } from "react";
import { Terminal } from "./terminal";
import { Eyebrow, Foot, type Slide } from "./ui";

type Outline = { title: ReactNode; slide: number }[];

// The titles of the deck's sections. The deck passes `outline`; an MDX file never sets it.
export function Agenda({ outline = [] }: { outline?: Outline }) {
  return (
    <div className="m-agenda">
      <ol>
        {outline.map((s) => (
          <li key={s.slide}>
            <a href={`#${s.slide}`}>{s.title}</a>
          </li>
        ))}
      </ol>
    </div>
  );
}

export function Section({ children }: { children: ReactNode }) {
  return (
    <div className="m-section stack">
      <div className="m-rule" />
      <h1>{children}</h1>
    </div>
  );
}

export function Focus({ children }: { children: ReactNode }) {
  return (
    <div className="m-focus">
      <p>{children}</p>
    </div>
  );
}

export function Picture({ src, alt = "" }: { src: { src: string }; alt?: string }) {
  return (
    <div className="m-picture">
      <img src={src.src} alt={alt} />
    </div>
  );
}

export function Callout({ title, children }: { title?: ReactNode; children: ReactNode }) {
  return (
    <aside className="m-callout">
      {title && <b>{title}</b>}
      {children}
    </aside>
  );
}

// Markdown inside a JSX element becomes several sibling blocks, so each column
// is its own element. `split` gives the column widths as grid tracks, as in
// "2fr 3fr", for a column of code that needs more room than its neighbour.
export function Columns({ children, split }: { children: ReactNode; split?: string }) {
  return (
    <div className="m-columns" style={split ? { gridTemplateColumns: split } : undefined}>
      {children}
    </div>
  );
}

export function Col({ children }: { children: ReactNode }) {
  return <div className="m-col">{children}</div>;
}

// `width` is a share of the slide body, as in "60%".
export function Figure({ src, alt = "", width }: { src: { src: string }; alt?: string; width?: string }) {
  return (
    <figure className="m-figure">
      <img src={src.src} alt={alt} style={{ width }} />
    </figure>
  );
}

// `---` separates slides and never renders.
function Break() {
  return null;
}

// Speaker notes. The notes overlay and the presenter window show them; the
// slide does not.
export const Notes: (props: { children: ReactNode }) => null = () => null;

// The topic of this slide and of those after it, up to the next <Label> or
// <Section>. It shows above the slide and in the footer.
export const Label: (props: { children: ReactNode }) => null = () => null;

type Options = {
  // The talk's own components.
  components?: MDXComponents;
  // Those of them that fill a whole slide when they are all it holds.
  layouts?: MDXComponents;
  // Smaller type, for slides that hold more text and code.
  compact?: boolean;
  // Components that draw with `useCarry`, so two slides of one topic that both
  // hold one move it instead of redrawing it.
  morph?: unknown[];
};

const childrenOf = (el: ReactElement) => (el.props as { children?: ReactNode }).children;

// An MDX file compiles to one fragment of its top-level elements, and its
// content uses no hooks, so calling it outside render yields those elements.
function splitSlides(content: MDXContent, components: MDXComponents): ReactElement[][] {
  const root = content({ components }) as ReactElement<{ children?: ReactNode }>;
  const groups: ReactElement[][] = [[]];
  for (const el of Children.toArray(root.props.children)) {
    if (!isValidElement(el)) continue;
    if (el.type === Break) groups.push([]);
    else groups[groups.length - 1].push(el);
  }
  return groups.filter((g) => g.length > 0);
}

// A deck is Markdown with `---` between slides. A slide that opens with a `#`
// heading is a cover. A slide that holds one layout is that layout. Every other
// slide shows its label above and its number in the footer.
export function markdownSlides(content: MDXContent, options: Options = {}): Slide[] {
  const { components, layouts = {}, compact, morph = [] } = options;
  const builtin = { Section, Focus, Picture, Agenda, Callout, Columns, Col, Figure, Terminal, Notes, Label };
  const slides = splitSlides(content, { hr: Break, ...builtin, ...components, ...layouts }).map((g) => ({
    body: g.filter((el) => el.type !== Notes && el.type !== Label),
    notes: g.filter((el) => el.type === Notes).map(childrenOf),
    label: g.find((el) => el.type === Label),
  }));

  const full = new Set<unknown>([Section, Focus, Picture, ...Object.values(layouts)]);
  const outline: Outline = slides.flatMap((s, k) =>
    s.body[0]?.type === Section ? [{ title: childrenOf(s.body[0]), slide: k + 1 }] : [],
  );
  const bodyClass = compact ? "m-body m-md m-compact stack" : "m-body m-md stack";

  let current: ReactNode = null;
  let group = 0;
  return slides.map(({ body, notes, label }, k) => {
    const first = body[0]?.type;
    if (first === Section) current = null;
    if (label) current = childrenOf(label);
    if (first === Section || label) group += 1;
    const topic = current;
    const blocks = body.map((el) => (el.type === Agenda ? cloneElement(el, { outline } as object) : el));
    const whole = (body.length === 1 && full.has(first)) || first === "h1";
    return {
      id: String(k),
      group: whole ? undefined : group,
      morph: body.some((el) => morph.includes(el.type)),
      dark: first === Focus,
      notes: notes.length > 0 ? notes.map((c, i) => <Fragment key={i}>{c}</Fragment>) : "",
      render: (n: string) =>
        body.length === 1 && full.has(first) ? (
          blocks
        ) : first === "h1" ? (
          <div className="m-title m-cover stack">{blocks}</div>
        ) : (
          <>
            {topic && <Eyebrow>{topic}</Eyebrow>}
            <div className={bodyClass}>{blocks}</div>
            <Foot right={n} />
          </>
        ),
    };
  });
}
