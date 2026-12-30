import { ellipse, line, path, place } from "./geometry.mjs";
import { amountRange, fill, reshape, several } from "./layers.mjs";
import { color } from "./palette.mjs";
import { buildIngredient, commonIngredients } from "./ingredient.mjs";
import { drawTopping, mushroom } from "./toppings.mjs";

const { cream } = color;

const area = (d, paint, inside) => fill(path(d), paint, inside);
const stroke = (d, width, paint, end) => fill(line(d, width, end), paint);
const dots = (list, paint) =>
  list.map(([x, y, rx, ry = rx * 0.85, turn = 15]) => fill(ellipse(x, y, rx, ry, turn), paint));

/** Strokes for each digit, on a grid 10 wide and 16 tall. */
const DIGITS = [
  "M5 0C1 0 0 3 0 8C0 13 1 16 5 16C9 16 10 13 10 8C10 3 9 0 5 0",
  "M2 3L6 0L6 16",
  "M0 4C0 -1 10 -1 10 4C10 8 3 11 0 16L10 16",
  "M1 1C5 -1 10 0 9 4C9 7 6 8 4 8C8 8 10 10 10 12C10 17 3 17 0 14",
  "M7 16L7 0L0 11L10 11",
  "M9 0L2 0L1 7C5 5 10 7 10 11C10 17 3 17 0 14",
  "M8 0C3 2 0 7 0 11C0 17 10 17 10 11C10 6 3 6 0 10",
  "M0 0L10 0L4 16",
  "M5 8C0 7 0 0 5 0C10 0 10 7 5 8C-1 9 -1 16 5 16C11 16 11 9 5 8",
  "M10 6C10 11 0 11 0 5C0 -1 10 -1 10 5C10 10 8 14 4 16",
];
/** A number centered on a point. */
const number = (value, x, y, size, paint) =>
  [...String(value)].map((digit, i, { length }) =>
    fill(
      line(
        place(
          path(DIGITS[digit]),
          x + (15 * (i - (length - 1) / 2) - 5) * size,
          y - 8 * size,
          size
        ),
        4
      ),
      paint
    )
  );

const leg = (d, paint, width = 9) => stroke(d, width, paint, width * 0.85);

const spread = (count, from, to) =>
  Array.from({ length: count }, (_, i) => from + ((to - from) * i) / Math.max(1, count - 1));

/**
 * Foods and kitchen things with an outline of their own. `colors` names each
 * material so it can be changed, and `settings` holds any other dials. Foods that
 * also appear on dishes, such as herbs, reuse the topping. The kitchen
 * things follow the original artwork. The foods, apart from the mushroom, follow the
 * reference sheets in the Mizen Designs Figma file (1607:1960 and 1607:1958).
 */
const small = (name, x, y, size, turn, tone) =>
  drawTopping(name, (shape) => place(shape, x, y, size, turn), tone);

/** A topping as a food of its own, filling the canvas. */
const alone = (name, part, tone, size, x = 64, y = 64, turn = 0) => ({
  colors: { [part]: tone },
  draw: ({ names }) => small(name, x, y, size, turn, names[part]),
});

/** A whole ingredient, made smaller so two can sit together. */
const beside = (spec, x, y, size, turn = 0) =>
  reshape(buildIngredient(spec), (shape) =>
    place(
      shape.map(([px, py]) => [px - 64, py - 64]),
      x,
      y,
      size,
      turn
    )
  );

const drawings = {
  ruler: {
    colors: { ruler: "yolk", marks: "charcoal" },
    settings: { count: 5 },
    draw: ({ ruler, marks, count }) => [
      area(
        "M42 8C42 4 43 3 47 3L81 3C85 3 86 4 86 8L86 120C86 124 85 125 81 125L47 125C43 125 42 124 42 120Z",
        ruler.main,
        [
          area("M79 0C80 40 78 90 80 128L90 128L90 0Z", ruler.shade),
          ...spread(count, 24, count > 5 ? 104 : 92).map((y, i) =>
            stroke(`M36 ${y}L${i % 2 ? 52 : 56} ${y}`, count > 6 ? 4.6 : 5.6, marks.main)
          ),
        ]
      ),
    ],
  },

  measuringCup: {
    colors: { cup: "sky", handle: "blue", marks: "red" },
    settings: { count: 4 },
    draw: ({ cup, handle, marks, count }) => [
      stroke("M90 35L105 35C116 35 120 40 120 50C120 72 113 89 90 90", 10, handle.main),
      area(
        "M4 17C30 16 70 16 95 18C99 19 99 22 97 28C96 50 94 76 90 94C88 106 84 111 76 111L36 111C26 111 22 106 20 98C18 78 17 54 16 38C10 34 5 28 3 21Z",
        cup.main,
        [
          area(
            "M101 14C92 22 88 28 88 38C88 60 88 82 84 95C82 104 76 106 72 115L110 115L110 14Z",
            cup.shade
          ),
        ]
      ),
      ...spread(count, 38, 90).map((y, i) =>
        stroke(`M${i % 2 ? 45 : 44} ${y}L${i % 2 ? 60 : 62} ${y}`, 6.6, marks.shade)
      ),
    ],
  },

  eggTimer: {
    colors: { body: "blue", face: "butter", time: "red" },
    settings: { minutes: 15 },
    draw: ({ body, face, time, minutes }) => {
      const [x, y, r] = [63, 51, 33];
      const reach = (minutes / 60) * Math.PI * 2;
      const wedge = Array.from({ length: 41 }, (_, i) => {
        const a = (reach * i) / 40;
        return [x + Math.sin(a) * r * 0.8, y - Math.cos(a) * r * 0.8];
      });
      return [
        area(
          "M64 3C86 3 104 32 110 58C116 92 100 125 64 125C28 125 12 92 16 62C20 34 42 3 64 3Z",
          body.main,
          [area("M96 10C112 60 108 112 26 112L14 130L130 130L130 10Z", body.shade)]
        ),
        fill(ellipse(x, y, r, r), face.light),
        // The time left, as on a kitchen timer that winds down.
        fill(minutes < 60 ? [[x, y], ...wedge] : wedge, time.main),
        fill(ellipse(x, y, 4.2), body.dark),
        ...number(minutes, 63, 101, 1.15, face.light),
      ];
    },
  },

  recipeBook: {
    colors: { cover: "red", paper: "butter", print: "orange" },
    draw: ({ cover, paper, print }) => [
      area(
        "M5 32C8 30 12 29 16 28L112 28C118 28 121 32 121 38L125 95C125 101 122 102 117 102C98 97 82 99 72 104C66 108 62 108 56 104C44 98 26 99 14 102C6 102 3 100 3 95Z",
        cover.main
      ),
      area(
        "M11 40L10 91C12 96 16 95 20 94C36 91 50 92 58 97C62 101 66 101 70 97C82 91 98 92 108 95C114 96 118 94 118 90L114 40Z",
        print.light
      ),
      area("M11 30C24 19 48 19 63 30L64 94C52 84 30 84 10 88Z", paper.light),
      area("M62 30C78 17 100 19 114 27C115 45 117 70 118 88C100 84 78 84 64 94Z", paper.shade),
      ...[41, 53, 65].map((y) => stroke(`M26 ${y}Q38 ${y - 1.5} 50 ${y + 0.5}`, 5, paper.shade)),
      area(
        "M70 46C72 36 80 28 90 28C99 29 107 38 108 47C105 57 98 61 88 60C78 61 73 55 70 46Z",
        paper.light
      ),
      area("M79 49C79 43 84 37 88 38C94 38 97 44 99 49C94 53 84 52 79 49Z", print.light),
      ...[69, 78].map((y) => stroke(`M77 ${y}Q90 ${y - 1.5} 104 ${y + 0.5}`, 4.6, print.light)),
    ],
  },

  cuttingBoard: {
    colors: { board: "orange" },
    draw: ({ board }) => {
      // The loop is a real hole, so the background shows through it.
      const loop = (x, y) => line(ellipse(x, y, 11.6, 11, 40), 10.6);
      return [
        fill(loop(108, 23), board.shade),
        area("M104 34L121 30L112 42C109 46 112 48 117 52L104 56Z", board.shade),
        area(
          "M58 12C62 8 67 8 72 11L84 18L114 48C123 56 124 62 118 69L74 119C66 126 60 126 54 121L9 86C4 81 4 74 8 66C18 56 40 32 58 12Z",
          board.shade
        ),
        fill(loop(107, 19), board.main),
        area(
          "M74 12C84 20 92 14 98 7L97 27L117 28C113 32 108 35 108 40C108 44 111 46 115 50L90 52Z",
          board.main
        ),
        area(
          "M58 12C62 8 67 8 72 11L84 18L114 47C121 54 122 56 118 61L72 110C65 118 60 118 55 114L9 78C4 74 5 71 8 66C18 56 40 32 58 12Z",
          board.main
        ),
      ];
    },
  },

  eggs: {
    colors: { shell: "shell", yolk: "yolk" },
    draw: ({ shell, yolk, names }) => [
      ...beside({ ...commonIngredients.egg, color: names.shell }, 34, 61, 0.655),
      area(
        "M49 76C49 52 76 31 100 32C116 33 125 48 124 66C123 90 106 106 84 107C62 107 49 94 49 76Z",
        shell.shade,
        [
          area(
            "M49 76C49 52 76 31 100 32C110 33 118 42 117 58C115 80 98 97 76 98C58 98 49 90 49 76Z",
            shell.main
          ),
        ]
      ),
      area(
        "M62 72C62 60 74 49 87 49C96 49 101 55 100 63C98 76 86 85 75 84C67 84 62 79 62 72Z",
        yolk.main,
        [area("M61 77C76 80 92 70 97 52L106 52L104 90L61 90Z", yolk.shade)]
      ),
    ],
  },

  steak: {
    colors: { meat: "coral", fat: "shell" },
    draw: ({ meat, fat }) => [
      area(
        "M3 64C2 50 14 36 24 30C42 22 64 21 84 27C108 32 122 42 125 56C126 66 126 74 123 81C116 92 96 93 84 98C66 105 46 107 28 104C10 101 3 92 3 76Z",
        meat.shade,
        [
          stroke("M22 78L20 108", 6.5, meat.light),
          stroke("M107 62L103 100", 6.5, meat.light),
          area(
            "M3 60C4 46 14 36 22 31C40 21 62 21 84 26C108 31 126 43 125 54C122 64 110 66 98 68C74 70 60 78 36 78C18 78 0 74 3 60Z",
            fat.main,
            [
              area(
                "M2 63C8 55 14 55 16 47C26 33 46 27 66 28C86 30 104 37 113 48C116 55 110 60 97 64C74 68 56 78 36 78C18 78 0 76 2 63Z",
                meat.main
              ),
              stroke("M46 52C62 50 80 44 116 45", 5.5, fat.main),
              stroke("M30 43C34 51 40 53 46 52", 5.5, fat.main),
              stroke("M46 52C38 60 28 66 13 71", 5.5, fat.main),
            ]
          ),
        ]
      ),
    ],
  },

  drumstick: {
    colors: { meat: "orange", bone: "shell" },
    draw: ({ meat, bone }) => [
      area(
        "M34 82C24 80 9 80 4 88C1 96 6 102 12 103C10 112 16 118 26 117C36 116 37 107 35 102C40 100 46 98 48 94Z",
        bone.main,
        [area("M46 82C36 92 28 90 28 98C30 108 20 112 10 112L10 122L60 122L60 82Z", bone.shade)]
      ),
      area(
        "M30 80C40 52 54 18 82 11C106 7 124 24 124 48C122 72 100 82 78 87C64 91 54 97 44 97C42 90 36 84 30 80Z",
        meat.main,
        [area("M36 90C74 82 110 62 113 12L132 12L132 112L36 112Z", meat.shade)]
      ),
    ],
  },

  fish: {
    colors: { back: "blue", belly: "sky" },
    draw: ({ back, belly }) => [
      area(
        "M96 48C102 40 107 26 114 26C120 28 119 44 114 52C120 56 126 62 124 67C116 72 102 67 96 62Z",
        back.main
      ),
      area("M42 50C54 35 72 30 82 31C87 36 84 42 85 50Z", back.main),
      area("M72 86C82 84 85 75 90 77C95 87 84 94 72 90Z", back.main),
      area(
        "M3 84C14 64 36 42 62 41C78 40 98 42 105 52C104 66 88 82 70 90C52 98 24 101 6 96C7 93 10 93 12 91C8 90 4 89 3 84Z",
        belly.light,
        [
          area("M0 86C10 70 24 64 46 64C74 64 96 62 110 46L110 20L0 20Z", back.light),
          area("M47 82C52 72 66 72 75 74C72 83 56 90 47 82Z", back.main),
          ...dots(
            [
              [47, 54, 4.2],
              [63, 59, 4.2],
              [76, 51, 4.2],
            ],
            back.deep
          ),
          stroke("M2 91L11 90", 3, back.deep),
        ]
      ),
      fill(ellipse(18, 79, 3.8), back.dark),
    ],
  },

  noodleNest: {
    colors: { noodles: "yolk" },
    draw: ({ noodles }) => [
      stroke("M117 72C125 84 122 99 109 100", 6.5, noodles.light),
      area(
        "M3 76C2 62 8 48 20 42C24 36 30 33 36 32C44 23 58 17 74 19C82 20 88 23 92 27C98 25 105 28 106 35C114 42 116 50 117 58C121 66 122 76 119 84C114 92 106 94 101 99C92 111 70 113 53 105C42 109 32 104 26 100C14 98 5 88 3 76Z",
        noodles.light,
        [
          "M92 32C72 20 47 26 46 40C48 54 78 58 92 49C99 42 88 34 72 34C60 34 55 40 62 44C70 48 80 47 85 44",
          "M36 30C27 46 42 64 66 62C90 60 106 52 103 34",
          "M24 38C17 58 32 75 54 72",
          "M11 50C9 72 24 85 41 84",
          "M112 40C117 60 92 63 74 68C54 74 46 84 45 97",
          "M124 68C100 70 78 70 62 84",
          "M120 84C94 76 74 80 60 95",
          "M106 98C90 88 72 92 54 106",
          "M8 80C18 94 30 97 42 102",
        ].map((d) => stroke(d, 4.4, noodles.main))
      ),
    ],
  },

  crab: {
    colors: { shell: "red", eyes: "green" },
    draw: ({ shell, eyes }) => [
      ...[
        ["M32 72C20 71 10 75 6 83"],
        ["M34 84C22 86 14 92 13 101"],
        ["M41 92C29 98 28 107 36 112", 10],
        ["M98 73C110 70 120 74 122 80"],
        ["M97 84C108 84 117 90 119 98"],
        ["M90 93C101 98 103 106 100 111", 10],
      ].map(([d, width]) => leg(d, shell.main, width)),
      stroke("M38 62C22 63 11 60 10 46", 10, shell.shade),
      stroke("M92 62C108 63 118 58 117 46", 10, shell.shade),
      area(
        "M6 46C0 28 14 12 37 15C30 20 27 26 28 35C31 36 33 35 33 30C37 28 41 30 40 36C39 46 28 52 20 51C12 52 8 50 6 46Z",
        shell.main
      ),
      area(
        "M121 46C127 29 114 12 91 15C98 21 101 27 99 35C96 36 94 34 94 29C90 27 86 30 87 36C88 47 99 53 107 51C115 52 119 50 121 46Z",
        shell.main
      ),
      area(
        "M28 72C28 54 44 47 64 47C86 47 102 56 102 74C102 92 86 103 66 103C44 103 28 92 28 72Z",
        shell.main,
        [area("M26 82C48 98 84 98 104 78L104 110L26 110Z", shell.shade)]
      ),
      fill(ellipse(55, 46, 5.4, 8, 8), eyes.deep),
      fill(ellipse(75, 45, 5.4, 8, -8), eyes.deep),
      ...dots(
        [
          [53.5, 43.5, 2],
          [76.5, 42.5, 2],
        ],
        cream.light
      ),
    ],
  },

  cherryTomato: {
    colors: { skin: "red", stem: "green" },
    draw: ({ stem, names }) => [
      ...small("ball", 63, 70, 6.6, 0, names.skin),
      area(
        "M61 32C59 23 61 13 68 8C73 6 76 10 73 14C69 18 69 24 70 30C77 27 85 27 91 31C87 38 78 41 71 39C70 45 67 49 61 51C57 48 56 43 57 39C49 42 40 40 36 35C42 29 53 28 61 32Z",
        stem.main
      ),
    ],
  },
  tomatoWedge: alone("wedge", "flesh", "red", 2.9, 58, 60),
  friedEgg: alone("egg/fried", "white", "cream", 3.2, 63, 65),
  herb: alone("leaf/herb", "leaf", "green", 6.4, 64, 64, -30),
  basil: alone("leaf/basil", "leaf", "forest", 3.6, 49, 81),
  lettuce: alone("leaf/lettuce", "leaf", "green", 3.6, 67, 72),

  shrimp: {
    colors: { meat: "coral", eye: "charcoal" },
    settings: { whole: false },
    draw: ({ meat, eye, whole }) => [
      ...(whole
        ? [
            stroke("M92 30C104 14 114 10 123 14", 3.6, meat.shade, 2.4),
            stroke("M94 38C108 28 118 30 124 38", 3.6, meat.shade, 2.4),
            ...["M60 58L70 70", "M50 66L61 78", "M50 78L62 88"].map((d) => leg(d, meat.shade, 6)),
          ]
        : []),
      area(
        "M76 92C88 78 106 70 120 74C125 84 118 93 108 97C118 101 123 110 118 119C102 124 84 116 74 106Z",
        meat.shade
      ),
      area(
        whole
          ? "M110 38C100 20 72 8 46 14C18 22 2 46 5 74C8 104 38 120 68 114C80 111 88 106 88 98C86 90 78 88 68 88C50 90 40 80 42 68C44 56 54 50 68 52C86 54 104 50 110 38Z"
          : "M96 40C98 22 72 8 46 14C18 22 2 46 5 74C8 104 38 120 68 114C80 111 88 106 88 98C86 90 78 88 68 88C50 90 40 80 42 68C44 56 54 50 68 52C84 54 95 50 96 40Z",
        meat.main,
        [
          area("M0 72C10 100 40 110 92 94L92 130L0 130Z", meat.shade),
          stroke("M48 6C48 24 52 38 58 56", 6.5, meat.light),
          stroke("M4 44C20 48 32 56 46 68", 6.5, meat.light),
          stroke("M20 106C28 96 36 90 46 82", 6.5, meat.light),
        ]
      ),
      ...(whole ? [fill(ellipse(83, 31, 5.4), eye.deep)] : []),
    ],
  },

  saltShaker: {
    colors: { glass: "blue", filling: "shell", lid: "butter" },
    draw: ({ glass, filling, lid }) => [
      area(
        "M34 40C46 36 84 36 96 40C104 56 112 84 112 108C112 122 88 125 64 125C40 125 17 122 17 108C18 84 26 54 34 40Z",
        glass.light,
        [
          area(
            "M86 34C98 60 104 90 101 112C80 122 60 124 36 122L36 130L120 130L120 34Z",
            glass.main
          ),
        ]
      ),
      area(
        "M31 68C44 57 84 56 98 68C100 82 104 98 102 109C90 118 42 118 25 109C24 96 28 78 31 68Z",
        filling.light,
        [area("M20 88C50 91 80 86 110 78L110 122L20 122Z", filling.main)]
      ),
      area("M34 18L34 36C40 47 88 47 94 36L94 18Z", lid.deep),
      fill(ellipse(64, 17, 30, 13), lid.light),
      ...dots(
        [
          [51, 17, 3.4],
          [64, 11.5, 3.4],
          [77, 17, 3.4],
        ],
        lid.deep
      ),
    ],
  },

  taco: {
    colors: { tortilla: "yolk", tomato: "red", lettuce: "green", meat: "brown" },
    draw: ({ tortilla, lettuce, meat, names }) => [
      area(
        "M4 96C3 66 18 34 40 22C58 12 78 13 88 20L76 60L36 114C18 118 5 112 4 96Z",
        tortilla.light,
        [
          area(
            "M10 97C10 70 22 42 44 29C58 21 76 20 90 24L76 70L34 112C18 113 10 108 10 97Z",
            meat.main
          ),
        ]
      ),
      stroke("M26 58C27 42 38 30 56 25", 8, lettuce.light),
      ...[
        ["ball", 63, 28, 1.1, 0, names.tomato],
        ["leaf/herb", 86, 23, 1.7, -8, names.lettuce],
        ["ring/olive", 48, 37, 0.65, 0],
        ["ball", 42, 49, 1.1, 0, names.tomato],
        ["ball", 55, 40, 0.5, 0, "butter"],
        ["leaf/herb", 25, 72, 1.2, -30, names.lettuce],
        ["ball", 22, 64, 1.1, 0, names.tomato],
        ["ball", 34, 59, 0.6, 0, "butter"],
        ["leaf/herb", 36, 70, 1, 60, names.lettuce],
        ["ball", 18, 92, 1.2, 0, names.tomato],
        ["ball", 22, 79, 0.5, 0, "butter"],
        ["leaf/herb", 14, 80, 0.9, 20, names.lettuce],
        ["ball", 26, 101, 1.1, 0, names.tomato],
      ].flatMap((item) => small(...item)),
      area(
        "M30 115C32 90 42 60 62 42C78 26 96 22 108 30C120 40 126 58 124 70C116 82 84 90 62 102C50 108 40 115 30 115Z",
        tortilla.light,
        [
          area(
            "M37 116C38 92 48 64 66 47C80 33 96 28 107 34C120 44 128 58 128 70L128 120Z",
            tortilla.main
          ),
          area("M36 118C60 98 100 88 128 58L132 120Z", tortilla.shade),
          ...dots(
            [
              [96, 46, 5],
              [72, 60, 5.6],
              [58, 86, 5],
            ],
            tortilla.shade
          ),
        ]
      ),
    ],
  },

  croissant: {
    colors: { crust: "orange", creases: "wood" },
    draw: ({ crust, creases }) => [
      area(
        "M3 92C4 80 12 74 14 64C16 50 30 42 42 38C50 28 62 24 72 28C84 26 98 32 104 40C114 42 124 50 124 60C120 68 112 70 104 72C92 80 84 84 76 86C66 92 60 92 52 94C42 102 28 100 18 102C8 102 3 98 3 92Z",
        crust.main,
        [
          area("M2 98C30 96 80 84 126 54L130 110L2 110Z", crust.shade),
          stroke("M22 52C46 52 60 68 62 96", 6, creases.main, 4),
          stroke("M76 24C90 36 97 56 95 84", 5.5, creases.main, 4),
          stroke("M8 78C24 76 32 86 30 104", 5, creases.main),
          stroke("M52 38C64 43 72 51 76 62", 4.4, crust.light),
        ]
      ),
    ],
  },

  nigiri: {
    colors: { fish: "coral", rice: "shell", nori: "forest" },
    draw: ({ fish, rice, nori }) => [
      area("M9 74L16 103C30 112 56 110 76 101L112 89C122 80 122 58 118 46L60 50Z", rice.main, [
        area("M8 98C40 106 90 92 124 64L124 118L8 118Z", rice.shade),
        ...["M22 90Q28 86 34 90", "M46 93Q53 96 59 91", "M103 66Q108 62 113 65"].map((d) =>
          stroke(d, 3, rice.shade)
        ),
      ]),
      area(
        "M3 72C2 58 16 45 34 40C60 26 84 18 104 21C120 25 126 40 124 50C108 52 90 56 76 62C60 74 40 80 20 80C8 82 4 78 3 72Z",
        fish.main,
        [
          area("M2 74C30 76 60 66 78 52C96 48 112 46 128 38L128 90L2 90Z", fish.shade),
          ...[
            "M18 46C24 56 27 66 27 82",
            "M34 38C42 48 48 60 48 80",
            "M84 18C92 28 97 40 98 60",
            "M100 16C108 26 112 38 112 56",
          ].map((d) => stroke(d, 3.4, fish.light)),
        ]
      ),
      area(
        "M29 41C38 30 56 26 66 30C84 36 96 50 96 66L95 99L75 103C78 84 78 74 72 63C64 48 48 41 29 41Z",
        nori.main,
        [area("M70 58C80 62 92 62 100 58L100 110L70 110Z", nori.shade)]
      ),
    ],
  },

  mushroom: {
    colors: { cap: "brown", stem: "cream", gills: "butter" },
    draw: (tones) => mushroom((shape) => place(shape, 64, 63.5, 5.5), tones, true),
  },
};

export const drawingShapes = Object.keys(drawings);

/** Foods can be shown two or three at a time. */
const FOODS = new Set([
  "steak",
  "drumstick",
  "fish",
  "crab",
  "shrimp",
  "croissant",
  "nigiri",
  "taco",
  "mushroom",
  "cherryTomato",
  "tomatoWedge",
  "friedEgg",
  "herb",
  "basil",
  "lettuce",
]);

/** Starting values for each drawing. A catalog entry only lists what it changes. */
export const drawingTemplates = Object.fromEntries(
  Object.entries(drawings).map(([shape, { colors, settings }]) => [
    shape,
    { ...colors, ...settings, ...(FOODS.has(shape) && { amount: 1 }), size: 1, lean: 0 },
  ])
);
export const drawingRanges = {
  count: [2, 7, 1],
  minutes: [1, 60, 1],
  amount: amountRange,
  size: [0.5, 1, 0.01],
  lean: [-45, 45, 1],
};

export function buildDrawing(spec) {
  const drawing = drawings[spec.shape];
  if (!drawing) throw new Error(`Unknown drawing "${spec.shape}"`);
  const s = { ...drawingTemplates[spec.shape], ...spec };
  const tones = Object.keys(drawing.colors).map((name) => [name, color[s[name]]]);
  const one = drawing.draw({ ...s, ...Object.fromEntries(tones), names: s });
  const layers = several(one, s.amount);
  if (s.size === 1 && !s.lean) return layers;

  // Turn around the middle, then shrink or shift only as much as the canvas needs.
  const turned = reshape(layers, (shape) => place(centered(shape), 0, 0, 1, s.lean));
  const span = (axis) => {
    const values = turned.flatMap(({ shape }) => shape.map((point) => point[axis]));
    return [Math.min(...values), Math.max(...values)];
  };
  const [[left, right], [top, bottom]] = [span(0), span(1)];
  const scale = Math.min(1, 125 / Math.max(right - left, bottom - top)) * s.size;
  const settle = (low, high) => {
    const over = Math.max(0, high * scale - 62.5);
    const under = Math.max(0, -62.5 - low * scale);
    return 64 - over + under;
  };
  const [x, y] = [settle(left, right), settle(top, bottom)];
  return reshape(turned, (shape) => place(shape, x, y, scale));
}

const centered = (shape) => shape.map(([x, y]) => [x - 64, y - 64]);
