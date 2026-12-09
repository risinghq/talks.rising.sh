import type { Metadata } from "next";
import { type Theme, themeClass, themes } from "@slides/deck/themes";
import { Cover, Header } from "../cards";

export const metadata: Metadata = {
  title: "Temas · Presentaciones",
  description: "Los temas de color disponibles para una presentación.",
};

const swatches = ["canvas", "surface", "line", "muted", "ink", "accent"];

export default function Themes() {
  return (
    <main className="index theme-rising">
      <div className="index-wrap">
        <Header section={{ href: "/temas/", name: "temas" }} />
        <section className="index-intro">
          <h1>Temas</h1>
          <p>
            Cada presentación elige uno con <code>{'<Deck theme="nube" />'}</code>. La primera vista es una diapositiva normal y la
            segunda, una diapositiva oscura del mismo tema.
          </p>
        </section>
        <ul className="cards themes">
          {(Object.keys(themes) as Theme[]).map((name) => (
            <li key={name} className="theme-card">
              <div className="theme-covers">
                <Cover palette={themeClass(name)} tag="Tema" title={themes[name].label} />
                <Cover palette={themeClass(name)} tag="Sección" title="Oscura" dark />
              </div>
              <span className={`swatches ${themeClass(name)}`}>
                {swatches.map((s) => (
                  <i key={s} title={`--${s}`} style={{ background: `var(--${s})` }} />
                ))}
              </span>
              <span className="card-text">
                <b>{themes[name].label}</b>
                <code>theme=&quot;{name}&quot;</code>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
