import araceae from "../img/monocotiledoneas/araceae.jpg";
import araceaeUso from "../img/monocotiledoneas/araceae-uso.jpg";
import iridaceae from "../img/monocotiledoneas/iridaceae.jpg";
import iridaceaeUso from "../img/monocotiledoneas/iridaceae-uso.jpg";
import liliaceae from "../img/monocotiledoneas/liliaceae.jpg";
import liliaceaeUso from "../img/monocotiledoneas/liliaceae-uso.jpg";
import type { Band, Group, Topic } from "./types";

const bands: Band[] = [
  { name: "Alismatales", sub: "Subclase Arecidae", span: 1 },
  { name: "Liliales", sub: "Subclase Liliidae", span: 2 },
];

const groups = (uso: boolean): Group[] => [
  {
    name: "Araceae",
    example: "Zantedeschia aethiopica, Monstera deliciosa",
    img: uso ? araceaeUso : araceae,
  },
  { name: "Liliaceae", example: "Lilium candidum", img: uso ? liliaceaeUso : liliaceae },
  { name: "Iridaceae", example: "Iris florentina", img: uso ? iridaceaeUso : iridaceae },
];

export const monocotiledoneas: Topic = {
  slug: "monocotiledoneas",
  name: "Monocotiledóneas",
  clase: "Clase 10",
  summary: "Araceae, Liliaceae e Iridaceae: caracteres diagnósticos y especies de valor económico.",
  tables: [
    {
      id: "diagnosticos",
      title: "Caracteres diagnósticos",
      bands,
      cols: groups(false),
      rows: [
        {
          label: "Porte",
          cells: [
            [
              "Hierbas **acuáticas** o **terrestres** con rizomas o bulbos; **trepadoras** con raíces aéreas, **epífitas** o flotantes.",
              1,
            ],
            [
              "Hierbas **geófitas** con **bulbos**, rizomas o raíces tuberosas. Tallos sin crecimiento secundario.",
              1,
            ],
            [
              "Hierbas **geófitas** con **rizomas**, **cormos** o bulbos. Tallos sin crecimiento secundario.",
              1,
            ],
          ],
        },
        {
          label: "Hojas",
          cells: [
            [
              "Alternas, a veces basales, simples; láminas bien desarrolladas, a veces lobadas. Venación **paralela**, pinnada o palmada.",
              1,
            ],
            [
              "Mayormente **angostas**, de nervadura **paralela**, **sésiles** o con vaina basal. Anuales y delicadas.",
              2,
            ],
          ],
        },
        {
          label: "Inflorescencia",
          cells: [
            ["**Espádice** carnoso con muchas flores pequeñas, sostenido por una **espata**.", 1],
            ["—", 1],
            ["**Cima escorpioidea**, a veces reducida a una sola flor.", 1],
          ],
        },
        {
          label: "Flores y perianto",
          cells: [
            [
              "Bisexuales o **unisexuales**, radiales, sin brácteas individuales. Tépalos 4-6 o ausentes, inconspicuos.",
              1,
            ],
            ["**Tépalos** en igual número que los estambres.", 1],
            ["Bisexuales, **nectaríferas**, de olor dulce. **Tépalos** 6.", 1],
          ],
        },
        {
          label: "Androceo",
          cells: [
            ["Estambres 1-6.", 1],
            ["Tantos como tépalos, típicamente **6**; a veces más, o solo 3.", 1],
            ["**3** estambres, opuestos a los tépalos externos.", 1],
          ],
        },
        {
          label: "Gineceo",
          cells: [
            ["**Sincárpico**, 2-3 carpelos. Ovario **súpero**.", 1],
            ["**Sincárpico**, 3 carpelos. Ovario **súpero**, menos frecuente ínfero.", 1],
            ["**Sincárpico**, 3 carpelos. Ovario **ínfero**.", 1],
          ],
        },
        {
          label: "Placentación",
          cells: [
            ["Variada; de 1 a numerosos óvulos.", 1],
            ["**Axilar**, numerosos óvulos.", 1],
            ["**Axilar**.", 1],
          ],
        },
        {
          label: "Fruto",
          cells: [
            ["Generalmente **baya**; a veces utrículo o drupa.", 1],
            ["**Cápsula loculicida**; a veces baya.", 1],
            ["**Cápsula loculicida**.", 1],
          ],
        },
      ],
    },
    {
      id: "valor-economico",
      title: "Especies de valor económico",
      bands,
      cols: groups(true),
      foot: "Especies de la clase y referencias botánicas",
      rows: [
        {
          label: "Alimento y especias",
          cells: [
            ["**Colocasia esculenta** “**vituca**”.", 1],
            ["—", 1],
            ["**Crocus sativus** “azafrán”: especia de sus estigmas secos.", 1],
          ],
        },
        {
          label: "Ornamentales",
          cells: [
            ["**Zantedeschia aethiopica** “flor de cartucho”. **Monstera deliciosa** “costilla de Adán”.", 1],
            ["**Lilium candidum** “azucena”. **Tulipa** “tulipán”.", 1],
            ["**Iris** “lirio”, **Crocosmia**, **Tigridia**, **Freesia**, **Gladiolus**.", 1],
          ],
        },
        {
          label: "En el Perú",
          cells: [
            ["**26** géneros y unas **250** especies; **52** endémicas.", 1],
            ["—", 2],
          ],
        },
      ],
    },
  ],
};
