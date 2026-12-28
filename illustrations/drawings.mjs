import { ellipse, line, path, place } from "./geometry.mjs";
import { fill, reshape } from "./layers.mjs";
import { color } from "./palette.mjs";
import { mushroom } from "./parts.mjs";

const { cream } = color;

const area = (d, paint, inside) => fill(path(d), paint, inside);
const stroke = (d, width, paint, end) => fill(line(d, width, end), paint);
const dots = (list, paint) =>
  list.map(([x, y, rx, ry = rx * 0.85, turn = 15]) => fill(ellipse(x, y, rx, ry, turn), paint));

const leg = (d, paint, width = 9) => stroke(d, width, paint, width * 0.85);

const mirrored = (shape) => shape.map(([x, y]) => [128 - x, y]);
const spread = (count, from, to) =>
  Array.from({ length: count }, (_, i) => from + ((to - from) * i) / Math.max(1, count - 1));

/**
 * Foods and kitchen things with an outline of their own. `colors` names each
 * material so it can be changed, and `settings` holds any other dials. The kitchen
 * things follow the original artwork. The foods, apart from the mushroom, follow the
 * reference sheets in the Mizen Designs Figma file (1607:1960 and 1607:1958).
 */
const drawings = {
  ruler: {
    group: "tool",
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
    group: "tool",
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
    group: "tool",
    colors: { base: "blue", top: "butter", picture: "red" },
    draw: ({ base, top, picture }) => [
      area(
        "M64 3C86 3 104 32 110 58C116 92 100 125 64 125C28 125 12 92 16 62C20 34 42 3 64 3Z",
        top.light,
        [
          area("M0 60C30 66 90 66 128 60L128 130L0 130Z", base.main, [
            area("M103 56C104 84 90 110 24 109L14 130L130 130L130 56Z", base.shade),
          ]),
        ]
      ),
      area(
        "M45 49C44 42 48 38 52 33C56 27 60 25 64 26C68 28 69 32 72 36C78 41 80 47 77 50C68 52 54 52 45 49Z",
        picture.shade
      ),
      ...dots(
        [
          [33, 76, 4, 4],
          [46, 75.5, 4, 4],
          [64, 76, 2.8, 4.4, 0],
          [80, 75.5, 4, 3.8],
          [95, 76, 3.8, 4.2],
        ],
        top.light
      ),
      stroke("M58 92L58 103", 3.4, top.light),
      stroke("M65 92L71 92L68 96.5C74 97 73 103.5 65 103", 3.2, top.light),
    ],
  },

  recipeBook: {
    group: "tool",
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

  pot: {
    group: "tool",
    colors: { pot: "blue", flame: "yolk" },
    settings: { fire: true },
    draw: ({ pot, flame, fire }) => {
      const handle = line("M26 50C12 48 7 53 7 58C7 65 14 66 26 66", 7.4);
      const leg = line("M40 94C34 98 31 103 30 107", 7);
      const layers = [
        fill(handle, pot.deep),
        fill(mirrored(handle), pot.deep),
        ...(fire ? [fill(leg, pot.deep), fill(mirrored(leg), pot.deep)] : []),
        area("M21 42L21 76C24 90 36 97 50 97L80 97C96 96 104 88 106 76L107 42Z", pot.light, [
          area("M84 38C85 60 87 76 73 85C64 91 58 94 50 100L112 100L112 38Z", pot.main),
        ]),
        stroke("M64 21L64 30", 10.5, pot.deep),
        area("M20 42C24 32 42 25 64 25C86 25 104 32 109 42L109 50L20 50Z", pot.light, [
          area("M90 22C92 34 88 40 80 42C72 43 70 47 68 56L114 56L114 22Z", pot.main),
        ]),
        stroke("M64 24L64 29", 9.5, pot.deep),
        stroke("M22 42C40 54 88 54 107 43", 6.8, pot.deep),
        area(
          "M52 19C52 14 58 13 64 13C70 13 76 14 76 19C76 24 70 26 64 26C58 26 52 24 52 19Z",
          pot.deep
        ),
      ];
      if (!fire) return reshape(layers, (shape) => shape.map(([x, y]) => [x, y + 9]));
      return [
        ...layers,
        area(
          "M52 106C46 98 42 92 44 84C50 86 54 88 56 91C58 82 60 78 64 74C68 78 72 84 73 91C76 88 80 85 84 84C86 92 82 100 78 106Z",
          flame.main
        ),
        area(
          "M44 108C44 102 54 102 64 103C74 102 84 102 84 108C84 113 74 114 64 114C54 114 44 113 44 108Z",
          flame.main
        ),
        area(
          "M58 108C54 104 52 100 53 97C56 97 58 98 60 100C60 95 62 92 64 89C67 92 69 95 69 100C71 98 74 97 77 97C77 101 75 105 71 108Z",
          color.lemon.main
        ),
      ];
    },
  },

  cuttingBoard: {
    group: "tool",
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
    draw: ({ shell, yolk }) => [
      area(
        "M3 64C3 40 18 21 36 21C52 21 64 42 64 62C64 84 54 101 34 101C16 101 3 88 3 64Z",
        shell.main,
        [area("M2 87C30 92 46 76 66 44L74 110L2 110Z", shell.shade)]
      ),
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
    colors: { meat: "coral", fat: "peach" },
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
      area("M46 96C58 96 64 89 71 92C74 104 58 106 46 98Z", back.main),
      area(
        "M3 84C14 64 36 42 62 41C78 40 98 42 105 52C104 66 88 82 70 90C52 98 24 101 6 96C7 93 10 93 12 91C8 90 4 89 3 84Z",
        belly.light,
        [
          area("M0 86C10 70 24 64 46 64C74 64 96 62 110 46L110 20L0 20Z", back.light),
          stroke("M29 63C39 72 42 84 40 96", 5, back.light),
          area("M47 82C52 72 66 72 75 74C72 83 56 90 47 82Z", back.main),
          ...dots(
            [
              [44, 56, 3.6],
              [59, 61, 3.6],
              [68, 52, 3.2],
              [80, 51, 3.4],
              [58, 49, 1.8],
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

  potatoes: {
    colors: { skin: "orange" },
    draw: ({ skin }) => [
      area(
        "M3 66C4 44 28 21 54 21C72 21 84 34 84 46C82 70 62 91 40 91C18 91 3 84 3 66Z",
        skin.main,
        [
          area("M2 82C22 83 34 76 44 62C54 48 72 46 82 30L92 50L60 100L2 100Z", skin.shade),
          ...dots(
            [
              [16, 58, 3.4],
              [37, 31, 3],
              [58, 34, 4.2],
              [40, 53, 2.6],
            ],
            skin.shade
          ),
        ]
      ),
      area(
        "M41 84C42 62 64 41 90 40C112 40 125 52 124 66C123 92 96 106 70 106C52 106 41 98 41 84Z",
        skin.main,
        [
          area("M40 93C76 97 112 80 118 48L132 50L132 112L40 112Z", skin.shade),
          ...dots(
            [
              [54, 82, 4.4],
              [63, 60, 3.2],
              [81, 50, 3],
              [80, 83, 3],
              [100, 63, 4],
            ],
            skin.shade
          ),
        ]
      ),
    ],
  },

  shrimp: {
    colors: { meat: "prawn", belly: "shell" },
    draw: ({ meat, belly }) => [
      area("M30 54C40 46 54 45 62 50L58 68L30 76Z", belly.main),
      area(
        "M64 28C70 23 71 14 80 13C85 16 82 22 84 24C94 24 102 30 103 36C94 42 86 38 80 40C91 41 100 44 101 52C90 58 74 48 64 44Z",
        meat.shade,
        [stroke("M68 32C80 30 90 30 106 33", 3, meat.light)]
      ),
      area(
        "M30 17C40 10 58 12 68 18C73 26 72 38 66 46C54 46 44 46 40 48C32 52 32 60 32 66C32 78 28 92 20 94C4 76 2 56 4 44C8 30 18 20 30 17Z",
        meat.main,
        [
          stroke("M26 12C30 28 34 38 41 50", 8, meat.light),
          stroke("M8 32C18 40 26 48 36 56", 6.5, meat.light),
          stroke("M0 56C12 56 22 60 34 64", 8, meat.light),
          stroke("M6 80C16 74 24 72 34 68", 5.5, meat.light),
        ]
      ),
      area(
        "M15 84C22 74 32 74 40 68C47 62 54 55 62 54C70 56 74 62 72 70C82 70 92 72 98 68C104 62 110 60 113 62C114 68 109 72 110 76C116 76 122 72 125 73C124 88 104 112 78 117C54 120 26 112 20 98C17 94 15 90 15 84Z",
        meat.main,
        [
          area("M14 90C40 102 96 104 128 72L128 124L14 124Z", meat.shade),
          stroke("M66 74C50 78 46 94 58 120", 6, meat.light),
        ]
      ),
    ],
  },

  saltShaker: {
    colors: { glass: "blue", salt: "shell", lid: "butter" },
    draw: ({ glass, salt, lid }) => [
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
        salt.light,
        [area("M20 88C50 91 80 86 110 78L110 122L20 122Z", salt.main)]
      ),
      area("M34 18L34 36C40 47 88 47 94 36L94 18Z", lid.deep),
      fill(ellipse(64, 17, 30, 13), lid.light),
      ...dots(
        [
          [48, 14, 2.4],
          [58, 9.5, 2.2],
          [71, 9.5, 2.2],
          [80, 14, 2.4],
          [63, 18, 2.4],
        ],
        lid.deep
      ),
    ],
  },

  taco: {
    group: "dish",
    colors: { tortilla: "yolk", tomato: "red", lettuce: "green", meat: "brown" },
    draw: ({ tortilla, tomato, lettuce, meat }) => [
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
        ["tomato", 63, 28, 9],
        ["leaf", 86, 23, 15, -8],
        ["olive", 48, 37, 7],
        ["tomato", 42, 49, 9],
        ["corn", 55, 40, 4],
        ["leaf", 25, 72, 11, -30],
        ["tomato", 22, 64, 9],
        ["corn", 34, 59, 5],
        ["leaf", 36, 70, 9, 60],
        ["tomato", 18, 92, 10],
        ["corn", 22, 79, 4],
        ["leaf", 14, 80, 8, 20],
        ["tomato", 26, 101, 9],
      ].flatMap(([kind, x, y, size, turn = 0]) => {
        if (kind === "leaf") {
          return [fill(ellipse(x, y, size, size * 0.5, turn), lettuce.main)];
        }
        const paint = { tomato: tomato.main, olive: color.charcoal.main, corn: color.butter.main }[
          kind
        ];
        return [fill(ellipse(x, y, size, size * 0.85, -30), paint)];
      }),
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
              [78, 68, 5.6],
              [61, 80, 3.6],
              [70, 52, 3.8],
              [92, 38, 3.4],
              [103, 56, 4],
              [50, 97, 3.4],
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
          stroke("M8 63C32 56 50 66 56 98", 6.5, creases.main, 4),
          stroke("M42 34C64 44 74 62 75 92", 4.5, creases.main),
          stroke("M76 24C90 36 97 56 95 84", 5.5, creases.main, 4),
          stroke("M104 36C110 48 112 60 109 76", 4, creases.main),
          stroke("M16 84C27 83 33 90 29 104", 3.5, creases.main),
          stroke("M32 52C40 53 47 57 52 63", 3.6, crust.light),
          stroke("M63 36C70 41 75 47 79 55", 3.6, crust.light),
        ]
      ),
    ],
  },

  nigiri: {
    group: "dish",
    colors: { fish: "salmon", rice: "shell", nori: "forest" },
    draw: ({ fish, rice, nori }) => [
      area("M9 74L16 103C30 112 56 110 76 101L112 89C122 80 122 58 118 46L60 50Z", rice.main, [
        area("M8 98C40 106 90 92 124 64L124 118L8 118Z", rice.shade),
        ...[
          "M24 88Q30 85 35 89",
          "M43 94Q50 97 56 92",
          "M58 86Q63 82 68 85",
          "M102 62Q107 59 111 62",
        ].map((d) => stroke(d, 3, rice.shade)),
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

/** Starting values for each drawing. A catalog entry only lists what it changes. */
export const drawingTemplates = Object.fromEntries(
  Object.entries(drawings).map(([shape, { colors, settings }]) => [
    shape,
    { ...colors, ...settings, size: 1, lean: 0 },
  ])
);
export const drawingGroups = Object.fromEntries(
  Object.entries(drawings).map(([shape, { group = "ingredient" }]) => [shape, group])
);
export const drawingRanges = { count: [2, 7, 1], size: [0.5, 1, 0.01], lean: [-45, 45, 1] };

export function buildDrawing(spec) {
  const drawing = drawings[spec.shape];
  if (!drawing) throw new Error(`Unknown drawing "${spec.shape}"`);
  const s = { ...drawingTemplates[spec.shape], ...spec };
  const tones = Object.keys(drawing.colors).map((name) => [name, color[s[name]]]);
  const layers = drawing.draw({ ...s, ...Object.fromEntries(tones) });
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
