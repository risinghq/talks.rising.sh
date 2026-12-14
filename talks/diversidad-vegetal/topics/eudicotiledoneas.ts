import brassicaceae from "../img/eudicotiledoneas/brassicaceae.jpg";
import caesalpinaceae from "../img/eudicotiledoneas/caesalpinaceae.jpg";
import euphorbiaceae from "../img/eudicotiledoneas/euphorbiaceae.jpg";
import malvaceae from "../img/eudicotiledoneas/malvaceae.jpg";
import mimosaceae from "../img/eudicotiledoneas/mimosaceae.jpg";
import papilionaceae from "../img/eudicotiledoneas/papilionaceae.jpg";
import passifloraceae from "../img/eudicotiledoneas/passifloraceae.jpg";
import type { Node, Topic } from "./types";

type Family = {
  name: string;
  img?: { src: string };
  key: string;
  habito: string;
  flor: string;
  androceo: string;
  gineceo: string;
  fruto: string;
  uso: string;
};

const euphorbiaceaeData: Family = {
  name: "Euphorbiaceae",
  img: euphorbiaceae,
  key: "**Látex**, flores unisexuales, **ciatio** y fruto **esquizocarpo**",
  habito:
    "Árboles, arbustos, lianas o hierbas, con **látex**. Hojas alternas, simples, con glándulas en el peciolo y estípulas.",
  flor: "**Unisexuales**, de inflorescencia variable, a veces tipo **ciatio**. Sépalos 3-6.",
  androceo: "De 1 a numerosos estambres en la flor masculina.",
  gineceo: "Ovario **súpero**, 3 carpelos y 3 lóculos, placentación **axilar**.",
  fruto: "**Esquizocarpo**, baya, drupa o sámara.",
  uso: "**Hevea brasiliensis** (caucho), **Croton lechleri** (sangre de drago), **Manihot esculenta** (yuca), **Ricinus communis** (aceite de ricino, venenosa). Ornamentales: Euphorbia pulcherrima, Codiaeum, Acalypha.",
};

const malvaceaeData: Family = {
  name: "Malvaceae",
  img: malvaceae,
  key: "Androceo **monadelfo**, **calículo** y hojas **palmatinervias**",
  habito: "Árboles, arbustos y hierbas. Hojas alternas, con estípulas y nervadura **palmatinervia**.",
  flor: "**Pentámeras**, de corola dialipétala; a veces con **calículo**.",
  androceo: "**Monadelfo**: estambres numerosos sobre una columna; anteras con una sola teca.",
  gineceo: "**Sincárpico**, placentación **axilar**.",
  fruto: "Cápsula dehiscente por valvas o **esquizocarpo**.",
  uso: "**Gossypium** (algodón). Ornamental: **Hibiscus**.",
};

const passifloraceaeData: Family = {
  name: "Passifloraceae",
  img: passifloraceae,
  key: "**Zarcillos**, **androginóforo**, **corona** y fruto baya",
  habito:
    "Lianas o hierbas trepadoras con **zarcillos**. Hojas alternas, simples, con nectarios en el pecíolo y estípulas.",
  flor: "Regulares, con involucro de brácteas, **androginóforo** y **corona** de filamentos. Sépalos y pétalos 4-5.",
  androceo: "**5** estambres.",
  gineceo: "Ovario **súpero**, 3 carpelos, 1 lóculo, placentación **parietal**.",
  fruto: "**Baya**, raro cápsula; semillas ariladas.",
  uso: "**Passiflora edulis** “maracuyá”, **Passiflora ligularis** “granadilla”.",
};

const caesalpinaceaeData: Family = {
  name: "Caesalpinaceae",
  img: caesalpinaceae,
  key: "Flor levemente **zigomorfa**; 10 estambres libres",
  habito: "Árboles y arbustos, ricos en taninos. Hojas **pinnadas** o bipinnadas, con pulvino y estípulas.",
  flor: "Levemente **zigomorfas**, 5 pétalos; los laterales cubren el estandarte en la yema.",
  androceo: "**10** (o 5) estambres, libres o monadelfos.",
  gineceo: "",
  fruto: "",
  uso: "**Parkinsonia aculeata** “azote de cristo”.",
};

const papilionaceaeData: Family = {
  name: "Papilionaceae",
  img: papilionaceae,
  key: "Corola **papilionada**; estambres **diadelfos** (9+1)",
  habito:
    "Hierbas o enredaderas, a veces arbustos y árboles. Hojas pinnadas, trifolioladas o palmadas, con estípulas.",
  flor: "**Zigomorfas**, **papilionadas**: estandarte, alas y quilla.",
  androceo: "**10** estambres, **diadelfos** (9+1) o monadelfos.",
  gineceo: "",
  fruto: "",
  uso: "**Glycine max** (soya), **Phaseolus vulgaris** (frijol), **Pisum sativum** (arveja), **Vicia faba** (haba), **Arachis hypogaea** (maní), **Cicer arietinum** (garbanzo), **Medicago sativa** (alfalfa, forraje).",
};

const rosaceaeData: Family = {
  name: "Rosaceae",
  key: "**Hipanto** en copa; 5 pétalos y estambres **numerosos**; fruto variado",
  habito: "Árboles, arbustos o hierbas, a veces con espinas o aguijones. Hojas alternas con **estípulas**.",
  flor: "Actinomorfas, casi siempre bisexuales. 5 sépalos y 5 pétalos insertos en el borde del **hipanto**; a veces con **epicáliz**.",
  androceo: "Estambres **numerosos**, libres, insertos en el hipanto.",
  gineceo: "Los pistilos se ubican en el fondo del hipanto.",
  fruto: "Muy variado: **drupa**, **pomo**, **aquenio**, folículo o agregado.",
  uso: "**Malus** (manzano), **Prunus** (cerezo, ciruelo, durazno, almendro), **Fragaria** (fresa). Ornamental: **Rosa** (rosal).",
};

const mimosaceaeData: Family = {
  name: "Mimosaceae",
  img: mimosaceae,
  key: "Flores **actinomorfas** en espigas o cabezuelas; estambres numerosos",
  habito: "Árboles, arbustos y lianas. Hojas frecuentemente **bipinnadas**, con estípulas.",
  flor: "Pequeñas, **actinomorfas**, en espigas o cabezuelas; corola valvada.",
  androceo: "De (5)10 a más de **100** estambres, usualmente exsertos.",
  gineceo: "",
  fruto: "",
  uso: "**Acacia macracantha** “huarango”, **Prosopis pallida** “algarrobo”, Mimosa pudica, Calliandra.",
};

const brassicaceaeData: Family = {
  name: "Brassicaceae",
  img: brassicaceae,
  key: "Corola **cruciforme**, androceo **tetradínamo** y fruto **silicua**",
  habito: "Generalmente hierbas. Hojas alternas o basales, rara vez opuestas.",
  flor: "Corola **cruciforme**: 4 pétalos dialipétalos en cruz y 4 sépalos. Inflorescencia racimosa.",
  androceo: "Libre, **tetradínamo**.",
  gineceo: "**Sincárpico**, ovario **súpero**.",
  fruto: "**Silicua** o silícula, dehiscente por 2 valvas con un **replo**.",
  uso: "**Brassica** (brócoli, col, coliflor, repollito de Bruselas), rábano, nabo, berro, mostaza. Ornamental: Matthiola incana “alhelí”.",
};

const leaf = (name: string, note: string): Node => ({ name, note });

const detail = (f: Family): Node => ({
  name: f.name,
  img: f.img,
  kids: [
    leaf("Hábito y hojas", f.habito),
    leaf("Flor", f.flor),
    leaf("Androceo", f.androceo),
    leaf("Gineceo", f.gineceo),
    leaf("Fruto", f.fruto),
    leaf("Valor económico", f.uso),
  ],
});

const fabaceae = [caesalpinaceaeData, papilionaceaeData, mimosaceaeData];

const subfamily = (f: Family): Node => ({
  name: f.name,
  img: f.img,
  kids: [
    leaf("Hábito y hojas", f.habito),
    leaf("Flor", f.flor),
    leaf("Androceo", f.androceo),
    leaf("Valor económico", f.uso),
  ],
});

const root = (kids: Node[]): Node => ({ name: "Eudicotiledóneas", kids });

export const eudicotiledoneas: Topic = {
  slug: "eudicotiledoneas",
  name: "Eudicotiledóneas",
  clase: "Clase 13",
  summary: "Cuadro sinóptico de Euphorbiaceae, Malvaceae, Passifloraceae, Fabaceae, Brassicaceae y Rosaceae.",
  tables: [],
  trees: [
    {
      id: "resumen",
      title: "Las familias de un vistazo",
      root: root([
        { name: euphorbiaceaeData.name, img: euphorbiaceae, note: euphorbiaceaeData.key },
        { name: malvaceaeData.name, img: malvaceae, note: malvaceaeData.key },
        { name: passifloraceaeData.name, img: passifloraceae, note: passifloraceaeData.key },
        {
          name: "Fabaceae",
          note: "**Legumbre** y 1 carpelo con placentación marginal",
          kids: fabaceae.map((f) => ({ name: f.name, img: f.img, note: f.key })),
        },
        { name: brassicaceaeData.name, img: brassicaceae, note: brassicaceaeData.key },
        { name: rosaceaeData.name, note: rosaceaeData.key },
      ]),
    },
    {
      id: "euphorbiaceae-malvaceae",
      title: "Euphorbiaceae y Malvaceae",
      root: root([detail(euphorbiaceaeData), detail(malvaceaeData)]),
    },
    {
      id: "passifloraceae-brassicaceae",
      title: "Passifloraceae y Brassicaceae",
      root: root([detail(passifloraceaeData), detail(brassicaceaeData)]),
    },
    {
      id: "rosaceae",
      title: "Rosaceae",
      foot: "Referencias botánicas; no figura en la clase",
      root: root([detail(rosaceaeData)]),
    },
    {
      id: "fabaceae",
      title: "Fabaceae",
      root: {
        name: "Fabaceae",
        kids: [
          leaf(
            "Gineceo y fruto",
            "Ovario **súpero** de **1 carpelo**, placentación **marginal**. Fruto **legumbre**.",
          ),
          ...fabaceae.map(subfamily),
        ],
      },
    },
  ],
};
