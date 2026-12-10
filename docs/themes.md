# Themes

A deck picks its colors with the `theme` prop:

```tsx
<Deck slides={slides} theme="nube" />
```

The site's `/temas/` page shows each theme as a normal slide and a dark slide.

| Theme      | Look                                                                     |
| ---------- | ------------------------------------------------------------------------ |
| `papel`    | Warm paper with an ochre accent. A deck with no theme uses these colors. |
| `rising`   | Black on white, the rising.sh colors.                                    |
| `nube`     | Cool grey with a blue accent.                                            |
| `indigo`   | Light grey with an indigo accent.                                        |
| `herbario` | Pale green with a leaf-green accent.                                     |
| `arcilla`  | Cream with a clay accent.                                                |
| `carbon`   | Dark, with a yellow accent.                                              |
| `noche`    | Dark blue, with a light blue accent.                                     |
| `bosque`   | Dark green, with a light green accent.                                   |

A deck with no `theme` takes its colors from the element around it.
[`talks/diversidad-vegetal/theme.css`](../talks/diversidad-vegetal/theme.css)
sets one palette per topic this way.

## Add a theme

1. Add a name to [`packages/deck/themes.ts`](../packages/deck/themes.ts), with
   the label the `/temas/` page shows and whether the theme is dark:

   ```ts
   marea: { label: "Marea", dark: false },
   ```

2. Add a rule for it to
   [`packages/deck/themes.css`](../packages/deck/themes.css) that sets these
   variables:

   | Variable           | Colors                                                                           |
   | ------------------ | -------------------------------------------------------------------------------- |
   | `--canvas`         | The slide background.                                                            |
   | `--surface`        | Callouts and inline code.                                                        |
   | `--ink`            | Text. A dark slide uses it as its background.                                    |
   | `--muted`          | Secondary text.                                                                  |
   | `--line`           | Borders and rules.                                                               |
   | `--accent`         | The square before a heading, list bullets, link underlines and the progress bar. |
   | `--backdrop`       | The page around the slide.                                                       |
   | `--accent-inverse` | The accent on a dark slide.                                                      |
   | `--muted-inverse`  | Secondary text on a dark slide.                                                  |

A dark theme gets the `scheme-dark` class as well, which switches code blocks
to dark colors. `mise run dev` shows the new theme at
http://localhost:3000/temas/.
