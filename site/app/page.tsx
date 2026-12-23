import { themeClass } from "@slides/deck/themes";
import { Card, Header } from "./cards";
import { talks } from "./talks";

export default function Home() {
  return (
    <main className="index theme-rising">
      <div className="index-wrap">
        <Header />
        <section className="index-intro">
          <h1>Charlas</h1>
          <p>Las diapositivas de mis charlas, talleres y cursos.</p>
        </section>
        <ul className="cards">
          {talks.map((t) => (
            <Card key={t.href} {...t} palette={themeClass(t.theme)} />
          ))}
        </ul>
        <footer className="index-foot">
          <span>Con flechas o clic se avanza. N muestra las notas y F pone pantalla completa.</span>
          <a href="https://learn.rising.sh">Cursos gratis en learn.rising.sh (en inglés)</a>
          <a href="https://github.com/Railly/talks">Motor basado en Railly/talks</a>
        </footer>
      </div>
    </main>
  );
}
