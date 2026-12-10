import { decks } from "@slides/git-bootcamp";
import { Card, Header } from "../cards";

export default function Home() {
  return (
    <main className="index theme-rising">
      <div className="index-wrap">
        <Header section={{ href: "/git-bootcamp/", name: "git-bootcamp" }} />
        <section className="index-intro">
          <h1>Git bootcamp</h1>
          <p>
            Git para investigadores, en seis módulos. Las diapositivas están en inglés. Los ejercicios están
            en <a href="https://github.com/totallynotdavid/git-bootcamp">el repositorio del curso</a>.
          </p>
        </section>
        <ul className="cards">
          {decks.map((d, i) => (
            <Card
              key={d.slug}
              href={`/git-bootcamp/${d.slug}/`}
              palette="theme-arcilla"
              tag={`Módulo ${i + 1}`}
              name={d.name}
              summary={d.summary}
            />
          ))}
        </ul>
      </div>
    </main>
  );
}
