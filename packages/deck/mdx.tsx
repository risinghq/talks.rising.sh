"use client";

import type { MDXComponents, MDXContent } from "mdx/types";
import { Children, cloneElement, Fragment, isValidElement, type ReactElement, type ReactNode } from "react";
import { R } from "./motion";
import { Eyebrow, Foot, type Slide } from "./ui";

type Outline = { title: ReactNode; slide: number }[];
// The deck passes `n` and `outline` to every slide element; an MDX file never sets them.
type Injected = { n?: string; outline?: Outline };
type SlideProps = Injected & { notes?: string; children?: ReactNode };

export function Title({
  title,
  subtitle,
  children,
}: SlideProps & { title: ReactNode; subtitle?: ReactNode }) {
  return (
    <div className="m-title">
      <R as="h1">{title}</R>
      {subtitle && (
        <R i={1} as="p" className="m-lead">
          {subtitle}
        </R>
      )}
      {children && (
        <R i={2} className="m-meta">
          {children}
        </R>
      )}
    </div>
  );
}

export function Agenda({ title, outline = [] }: SlideProps & { title: ReactNode }) {
  return (
    <>
      <Eyebrow>Agenda</Eyebrow>
      <R i={1} as="h2" className="m-head">
        {title}
      </R>
      <R i={2} as="div" className="m-agenda">
        <ol>
          {outline.map((s) => (
            <li key={s.slide}>
              <a href={`#${s.slide}`}>{s.title}</a>
            </li>
          ))}
        </ol>
      </R>
    </>
  );
}

export function Section({ children }: SlideProps) {
  return (
    <div className="m-section">
      <R className="m-rule" />
      <R i={1} as="h1">
        {children}
      </R>
    </div>
  );
}

export function Focus({ children }: SlideProps) {
  return (
    <R i={1} className="m-focus">
      <p>{children}</p>
    </R>
  );
}

export function Content({
  title,
  subtitle,
  children,
  n,
}: SlideProps & { title: ReactNode; subtitle?: ReactNode }) {
  return (
    <>
      <Eyebrow>{title}</Eyebrow>
      {subtitle && (
        <R i={1} as="h2" className="m-head">
          {subtitle}
        </R>
      )}
      <R i={2} className="m-body">
        {children}
      </R>
      <Foot left={title} right={n} />
    </>
  );
}

export function Picture({ src, alt = "" }: SlideProps & { src: { src: string }; alt?: string }) {
  return (
    <R className="m-picture">
      <img src={src.src} alt={alt} />
    </R>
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

// `---` in a Markdown deck. It separates slides and never renders.
function Break() {
  return null;
}

// Speaker notes in a Markdown deck. The notes overlay and the presenter window
// show them; the slide does not.
export const Notes: (props: { children: ReactNode }) => null = () => null;

const childrenOf = (el: ReactElement) => (el.props as { children?: ReactNode }).children;

// A deck written as Markdown, with `---` between slides. A slide that opens
// with a `#` heading is a cover and its heading names the deck; a slide that
// holds only <Section> is a dark section title. Every other slide shows the
// deck's name and its number in the footer. `components` adds the talk's own
// components to the ones above.
export function markdownSlides(content: MDXContent, components: MDXComponents = {}): Slide[] {
  const root = content({
    components: { hr: Break, Notes, Section, Columns, Col, Callout, ...components },
  }) as ReactElement<{
    children?: ReactNode;
  }>;
  const groups: ReactElement[][] = [[]];
  for (const el of Children.toArray(root.props.children)) {
    if (!isValidElement(el)) continue;
    if (el.type === Break) groups.push([]);
    else groups[groups.length - 1].push(el);
  }
  const slides = groups.filter((g) => g.length > 0);
  const cover = slides.find((g) => g[0].type === "h1")?.[0];
  const title = cover ? childrenOf(cover) : "";

  return slides.map((g, k) => {
    const body = g.filter((el) => el.type !== Notes);
    const notes = g.filter((el) => el.type === Notes).map(childrenOf);
    const reveal = body.map((el, i) => (
      <R key={i} i={i}>
        {el}
      </R>
    ));
    const kind = body[0]?.type === "h1" ? "cover" : body[0]?.type === Section ? "section" : "content";
    return {
      id: String(k),
      dark: kind === "section",
      notes: notes.length > 0 ? notes.map((c, i) => <Fragment key={i}>{c}</Fragment>) : "",
      render: (n: string) =>
        kind === "section" ? (
          body
        ) : kind === "cover" ? (
          <div className="m-title m-cover">{reveal}</div>
        ) : (
          <>
            <div className="m-body m-md">{reveal}</div>
            <Foot left={title} right={n} />
          </>
        ),
    };
  });
}

const darkSlides = new Set<unknown>([Focus]);

// An MDX file compiles to one fragment of its top-level elements, and its
// content uses no hooks, so calling it outside render yields those elements:
// each one is a slide.
export function mdxSlides(content: MDXContent): Slide[] {
  const root = content({}) as ReactElement<{ children?: ReactNode }>;
  const elements = Children.toArray(root.props.children).filter(isValidElement<SlideProps>);
  const outline: Outline = elements.flatMap((el, k) =>
    el.type === Section ? [{ title: el.props.children, slide: k + 1 }] : [],
  );
  return elements.map((el, k) => ({
    id: String(k),
    dark: darkSlides.has(el.type),
    notes: el.props.notes ?? "",
    render: (n: string) => cloneElement(el, { n, outline } satisfies Injected),
  }));
}
