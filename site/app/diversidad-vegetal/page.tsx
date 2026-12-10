import { topics } from "@slides/diversidad-vegetal";
import { Card, Header } from "../cards";

export default function Home() {
  return (
    <main className="index theme-rising">
      <div className="index-wrap">
        <Header section={{ href: "/diversidad-vegetal/", name: "diversidad-vegetal" }} />
        <section className="index-intro">
          <h1>Diversidad Vegetal</h1>
          <p>Cuadros comparativos para el curso de la UNMSM. Cada tema es una presentación.</p>
        </section>
        <ul className="cards">
          {topics.map((t) => (
            <Card
              key={t.slug}
              href={`/diversidad-vegetal/${t.slug}/`}
              palette={`theme-papel theme-${t.slug}`}
              tag={t.clase}
              name={t.name}
              summary={t.summary}
            />
          ))}
        </ul>
      </div>
    </main>
  );
}
