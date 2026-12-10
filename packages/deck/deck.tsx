"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState, useSyncExternalStore } from "react";
import { EASE } from "./motion";
import { useNav } from "./nav";
import { Stage } from "./stage";
import { type Theme, themeClass } from "./themes";
import type { Slide } from "./ui";

const text = {
  es: {
    notes: "Notas",
    next: "sigue",
    keys: "N notas · P presentador · F pantalla completa",
    end: "Fin de la presentación",
    none: "Esta diapositiva no tiene notas.",
    restart: "Reiniciar el cronómetro",
  },
  en: {
    notes: "Notes",
    next: "next",
    keys: "N notes · P presenter · F full screen",
    end: "End of the deck",
    none: "This slide has no notes.",
    restart: "Restart the timer",
  },
};

type Lang = keyof typeof text;
type Strings = (typeof text)[Lang];

const slideClass = (s: Slide) => ["slide", s.dark && "dark", s.className].filter(Boolean).join(" ");
const pageNumber = (index: number) => String(index + 1).padStart(2, "0");

function SlideView({ slides, index }: { slides: Slide[]; index: number }) {
  const s = slides[index];
  return (
    <section className={slideClass(s)}>
      <div className="grain" />
      {s.render(pageNumber(index))}
    </section>
  );
}

// The page URL does not change while a deck is open.
const noChanges = () => () => {};

function openPresenter() {
  open(`${location.pathname}?presenter${location.hash}`, "presenter", "popup,width=1400,height=860");
}

// The view the room sees. Printing lays out every slide as one page; see the
// print rules in styles.css.
function Audience({ slides, t }: { slides: Slide[]; t: Strings }) {
  const { index, dir, go } = useNav(slides.length);
  const [notes, setNotes] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      const key = e.key.toLowerCase();
      if (key === "n") setNotes((v) => !v);
      else if (key === "p") openPresenter();
      else if (key === "f") document.documentElement.requestFullscreen?.();
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, []);

  const slide = slides[index];
  const next = slides[index + 1]?.speaker;
  const handoff = slide.speaker && next && next !== slide.speaker ? next : undefined;

  return (
    <>
      <div
        className="viewport"
        onClick={(e) => {
          if ((e.target as Element).closest("a, button")) return;
          go(e.clientX > innerWidth / 2 ? index + 1 : index - 1);
        }}
      >
        <Stage className="screen">
          <AnimatePresence initial={false} custom={dir} mode="popLayout">
            <motion.div
              key={slide.id}
              className="layer"
              custom={dir}
              variants={{
                enter: (d: number) => ({ opacity: 0, x: d * 60, filter: "blur(6px)" }),
                center: (d: number) => ({
                  opacity: 1,
                  x: 0,
                  filter: "blur(0px)",
                  transition: { duration: d ? 0.55 : 0, ease: EASE },
                }),
                exit: (d: number) => ({
                  opacity: 0,
                  x: d * -60,
                  filter: "blur(6px)",
                  transition: { duration: d ? 0.55 : 0, ease: EASE },
                }),
              }}
              initial="enter"
              animate="center"
              exit="exit"
            >
              <SlideView slides={slides} index={index} />
            </motion.div>
          </AnimatePresence>
          <motion.div
            className="progress"
            animate={{ width: `${((index + 1) / slides.length) * 100}%` }}
            transition={{ duration: 0.6, ease: EASE }}
          />
        </Stage>
      </div>
      <div className="hud">
        {slide.speaker && (
          <span className="speaker">
            {slide.speaker}
            {handoff && (
              <b>
                {" "}
                → {t.next} {handoff}
              </b>
            )}
          </span>
        )}
        <span>
          {index + 1} / {slides.length}
        </span>
        <span>{t.keys}</span>
        <button type="button" onClick={() => print()}>
          PDF
        </button>
      </div>
      <div className="print">
        {slides.map((s, k) => (
          <SlideView key={s.id} slides={slides} index={k} />
        ))}
      </div>
      <AnimatePresence>
        {notes && (
          <motion.div
            className="notes"
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ duration: 0.4, ease: EASE }}
          >
            <small>
              {t.notes} · {index + 1} / {slides.length}
              {slide.speaker && ` · ${slide.speaker}`}
              {handoff && ` → ${t.next} ${handoff}`}
            </small>
            {slide.notes}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

const clock = (ms: number) => {
  const s = Math.floor(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};

// The speaker's window: this slide, the next one, the notes and a timer. It
// follows the audience window over the channel in nav.ts.
function Presenter({ slides, t }: { slides: Slide[]; t: Strings }) {
  const { index } = useNav(slides.length);
  const [start, setStart] = useState(() => Date.now());
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const notes = slides[index].notes;
  return (
    <div className="presenter">
      <header>
        <span>
          {index + 1} / {slides.length}
        </span>
        <button type="button" title={t.restart} onClick={() => setStart(Date.now())}>
          {clock(now - start)}
        </button>
        <span>{new Date(now).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>
      </header>
      <Stage className="current">
        <SlideView key={index} slides={slides} index={index} />
      </Stage>
      <div className="side">
        <Stage className="next">
          {index + 1 < slides.length ? (
            <SlideView key={index + 1} slides={slides} index={index + 1} />
          ) : (
            <div className="end">{t.end}</div>
          )}
        </Stage>
        <div className="speaker-notes">{notes || <p className="none">{t.none}</p>}</div>
      </div>
    </div>
  );
}

// Without a theme the deck takes the palette of its parent element, which a
// talk with its own palette sets. `lang` is the language of the slides and of
// the deck's own labels. The page opens as the presenter window when its URL
// has `?presenter`.
export function Deck({ slides, theme, lang = "es" }: { slides: Slide[]; theme?: Theme; lang?: Lang }) {
  // False on the server and during hydration, which have no URL to read.
  const presenter = useSyncExternalStore(
    noChanges,
    () => new URLSearchParams(location.search).has("presenter"),
    () => false,
  );
  const View = presenter ? Presenter : Audience;
  return (
    <div className={theme && themeClass(theme)} lang={lang}>
      <View slides={slides} t={text[lang]} />
    </div>
  );
}
