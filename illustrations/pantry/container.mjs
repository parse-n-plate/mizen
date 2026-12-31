import {
  area,
  ball,
  color,
  cut,
  fill,
  line,
  oval,
  path,
  place,
  soft,
  stroke,
  sym,
} from "./shared.mjs";

const shapes = {
  jar: {
    d: "M85 32C98 36 105 44 105 57L105 103C105 118 95 123 64 123",
    lid: [28, 10, 20],
    fill: [52, 114],
    label: [70, 98],
  },
  bottle: {
    d: "M75 24L75 42C77 54 97 56 97 74L97 111C97 121 88 124 64 124",
    lid: [13, 3, 18],
    fill: [74, 116],
    label: [78, 104],
  },
  milkBottle: {
    d: "M81 20L81 36C83 52 100 56 100 74L100 111C100 121 91 124 64 124",
    lid: [20, 6, 11],
    fill: [68, 115],
    label: [84, 104],
  },
  spice: {
    d: "M96 38L96 106C96 119 86 124 64 124",
    lid: [33, 8, 24],
    fill: [50, 114],
    label: [74, 100],
  },
  wine: {
    d: "M75 14L75 46C77 62 94 64 94 84L94 111C94 121 86 124 64 124",
    lid: [13, 1, 20],
    fill: [82, 116],
    label: [90, 108],
  },
  tub: { d: "M114 42L104 102C101 116 86 121 64 121", lid: [53, 26, 13], label: [62, 100] },
  squeeze: {
    d: "M82 42C95 46 99 54 99 64C99 74 93 80 93 88C93 96 98 104 97 113C96 121 88 124 64 124",
    lid: [20, 30, 11],
    label: [66, 100],
  },
  can: { d: "M102 22L102 108C102 119 86 124 64 124", tin: 22, label: [34, 104] },
  lowCan: { d: "M118 44L118 88C118 102 94 109 64 109", tin: 44, label: [54, 82] },
  glass: { d: "M104 20L93 112C92 121 82 124 64 124", open: [40, 11, 20], fill: [38, 115] },
  cup: { d: "M96 30L96 100C96 117 84 122 58 122" },
  mug: { d: "M96 30L96 100C96 117 84 122 58 122", open: [38, 12, 30], fill: [33, 33], cx: 58 },
};

/** A label that bends with the can or jar it is on. `bend` is how far its middle drops. */
const band = (cx, w, y1, y2, bend) =>
  path(
    `M${cx - w} ${y1}Q${cx} ${y1 + bend * 2} ${cx + w} ${y1}L${cx + w} ${y2}Q${cx} ${y2 + bend * 2} ${cx - w} ${y2}Z`
  );

const lidOn = ([w, y, h], c) => [
  fill(
    sym(
      `M${64 + w} ${y + 3}L${64 + w} ${y + h}C${64 + w} ${y + h + 5} ${64 + w * 0.6} ${y + h + 7} 64 ${y + h + 7}`
    ),
    c.main,
    [
      area(
        `M${64 + w * 0.45} ${y}L${64 + w * 0.4} ${y + h + 12}L${66 + w} ${y + h + 12}L${66 + w} ${y}Z`,
        c.shade
      ),
    ]
  ),
  oval(64, y + 3, w, w * 0.27, c.light),
];

const special = {
  carton: ({ glass, contents, label }) => [
    fill(
      soft(
        [
          [22, 48],
          [34, 24],
          [34, 8],
          [88, 8],
          [88, 24],
          [108, 44],
          [108, 112],
          [78, 124],
          [22, 118],
        ],
        4
      ),
      glass.main,
      [
        area("M78 50L88 22L112 42L112 120L78 126Z", glass.shade),
        area("M34 4L88 4L88 24L34 24Z", contents.main),
        area("M34 23L88 23L78 50L20 48Z", glass.light),
        ...(label
          ? [
              area("M18 74C34 66 46 84 62 76C72 71 76 74 78 75L78 128L18 124Z", contents.light),
              area("M78 75C88 70 98 74 112 66L112 120L78 128Z", contents.shade),
            ]
          : []),
      ]
    ),
  ],
  box: ({ glass, contents, label }) => [
    fill(
      soft(
        [
          [16, 22],
          [46, 8],
          [112, 16],
          [112, 110],
          [82, 124],
          [16, 116],
        ],
        4
      ),
      glass.main,
      [
        area("M82 28L116 12L116 120L82 128Z", glass.shade),
        area("M12 22L46 4L116 14L82 30Z", glass.light),
        ...(label
          ? [
              area("M12 58L82 66L82 104L12 97Z", contents.light),
              area("M82 66L116 52L116 90L82 104Z", contents.main),
              oval(47, 80, 17, 11, contents.shade, [], 8),
            ]
          : []),
      ]
    ),
  ],
  openTub: ({ glass, contents, label }) => [
    area("M7 58L17 104C20 116 40 121 64 121C88 121 108 116 111 104L121 58Z", glass.main, [
      area("M90 50C96 84 84 108 52 126L130 130L130 50Z", glass.shade),
      ...(label ? [oval(58, 98, 25, 12.5, contents.light)] : []),
    ]),
    oval(64, 58, 58, 21, glass.light),
    oval(64, 59, 50, 16, glass.deep),
    stroke("M78 46L96 14", 13, color.steel.light),
    stroke("M97 12L109 -10", 11, color.orange.main),
    // Thick and low, with the marks a knife leaves.
    area(
      "M15 60C16 48 28 46 36 42C46 34 62 34 72 40C84 42 112 44 113 60C104 76 24 76 15 60Z",
      contents.main,
      [
        area("M98 36C98 54 84 68 52 80L124 80L124 36Z", contents.shade),
        stroke("M32 56Q50 66 78 55", 5, contents.shade, 3),
        stroke("M44 45Q53 40 62 42", 5, contents.light),
      ]
    ),
  ],
  packet: ({ glass, contents, label }) => [
    fill(
      soft(
        [
          [22, 6],
          [106, 6],
          [104, 24],
          [110, 64],
          [104, 106],
          [106, 122],
          [22, 122],
          [24, 106],
          [18, 64],
          [24, 24],
        ],
        4
      ),
      glass.main,
      [
        area("M92 0C98 40 98 90 74 130L130 130L130 0Z", glass.shade),
        area("M10 0L118 0L118 19L10 19Z", glass.light),
        area("M10 109L118 109L118 130L10 130Z", glass.light),
        ...(label
          ? [
              oval(61, 65, 31, 29, color.cream.light, [], 12),
              ...[
                [51, 57, 8.5],
                [71, 64, 11],
                [53, 78, 6.5],
              ].map(([x, y, r]) => ball(x, y, r, contents)),
            ]
          : []),
      ]
    ),
  ],
  bag: ({ glass, contents, label }) => [
    area(
      "M27 26C24 54 16 92 21 114C24 123 40 124 64 124C90 124 104 123 107 114C112 92 104 54 101 26Z",
      glass.main,
      [area("M90 20C90 54 100 92 86 130L118 130L118 20Z", glass.shade)]
    ),
    fill(
      soft(
        [
          [25, 6],
          [103, 6],
          [104, 30],
          [24, 30],
        ],
        4
      ),
      glass.shade,
      [area("M20 0L108 0L108 17L20 17Z", glass.light)]
    ),
    ...(label
      ? [
          oval(62, 78, 27, 25, contents.main),
          stroke("M58 97C62 88 60 76 65 64", 3.6, glass.light),
          ...[
            [54, 86, -48],
            [69, 84, 42],
            [55, 73, -38],
            [71, 71, 46],
            [66, 61, 8],
          ].map(([x, y, turn]) => oval(x, y, 4.2, 7.4, glass.light, [], turn)),
        ]
      : []),
  ],
};

const UNGLAZED = new Set(["can", "lowCan", "squeeze"]);
const LIDLESS = new Set([
  "can",
  "lowCan",
  "mug",
  "cup",
  "carton",
  "bag",
  "box",
  "packet",
  "openTub",
]);

/** Jars, bottles, cans, cartons and bags: one body, with a lid, contents and a label. */
export const container = {
  colors: { glass: "sky", contents: "yolk", lid: "red" },
  settings: { form: "jar", label: true, chunks: false, straw: true, full: 1 },
  choices: { form: [...Object.keys(shapes), ...Object.keys(special)] },
  uses: (key, { form }) =>
    ({
      glass: !UNGLAZED.has(form),
      lid: !LIDLESS.has(form),
      label: !["glass", "mug", "cup"].includes(form),
      chunks: Boolean(shapes[form]?.lid && shapes[form].fill),
      straw: form === "glass",
      full: Boolean(shapes[form]?.fill),
    })[key] ?? true,
  draw(props) {
    const { form, glass, contents, lid, label, chunks, straw, full } = props;
    if (special[form]) return special[form](props);
    const { d, cx = 64, ...s } = shapes[form];
    const body = sym(d, cx);
    const right = Math.max(...body.map(([x]) => x));
    const w = right - cx;
    const shadeOver = (c, from = 0.5) =>
      area(
        `M${cx + w * from} 0C${cx + w * (from + 0.1)} 50 ${cx + w * from} 100 ${cx + w * 0.1} 130L${right + 9} 130L${right + 9} 0Z`,
        c.shade
      );
    const mark = (y1, y2) => [
      fill(band(cx, w + 2, y1, y2, w * 0.17), color.cream.light, [
        area(
          `M${cx + w * 0.6} 0L${cx + w * 0.5} 130L${right + 9} 130L${right + 9} 0Z`,
          color.cream.shade
        ),
      ]),
      oval(cx - 3, (y1 + y2) / 2 + 7, Math.min(w * 0.42, 13), (y2 - y1) * 0.27, contents.main),
    ];

    if (s.tin) {
      const steel = color.steel;
      return [
        fill(body, steel.main, [
          area(
            `M${cx + w * 0.55} 0L${cx + w * 0.45} 130L${right + 9} 130L${right + 9} 0Z`,
            steel.shade
          ),
          ...(label
            ? [
                fill(band(cx, w + 2, ...s.label, w * 0.3), contents.main, [
                  shadeOver(contents, 0.55),
                ]),
                oval(
                  cx - 4,
                  (s.label[0] + s.label[1]) / 2 + w * 0.26,
                  w * 0.44,
                  (s.label[1] - s.label[0]) * 0.3,
                  color.cream.light
                ),
              ]
            : []),
        ]),
        oval(cx, s.tin, w, w * 0.3, steel.light),
        oval(cx, s.tin + 0.5, w * 0.8, w * 0.21, steel.shade, [
          oval(cx - 1, s.tin + 2.5, w * 0.8, w * 0.21, steel.main),
        ]),
      ];
    }
    if (form === "squeeze") {
      return [
        fill(
          soft(
            [
              [59, 2],
              [69, 2],
              [76, 34],
              [52, 34],
            ],
            4
          ),
          lid.light,
          [area("M66 0L70 40L80 40L72 0Z", lid.shade)]
        ),
        fill(body, contents.main, [shadeOver(contents), ...(label ? mark(...s.label) : [])]),
        ...lidOn(s.lid, lid),
      ];
    }
    if (form === "tub") {
      return [
        fill(body, glass.main, [shadeOver(glass), ...(label ? mark(...s.label) : [])]),
        ...lidOn(s.lid, lid),
      ];
    }
    if (form === "cup") {
      return [
        area("M8 34L16 82C20 112 40 122 64 122C88 122 108 112 112 82L120 34Z", glass.main, [
          area("M92 30C100 78 84 108 44 126L130 130L130 30Z", glass.shade),
          stroke("M20 60Q23 82 32 94", 7, glass.light),
        ]),
        oval(64, 34, 57, 21, glass.light),
        oval(64, 36, 48, 15.5, glass.deep, [
          oval(64, 41, 48, 15, contents.main),
          oval(48, 38, 14, 4, contents.light),
        ]),
      ];
    }
    if (form === "mug") {
      return [
        fill(line("M92 50C118 44 120 88 92 94", 11), glass.shade),
        fill(body, glass.main, [shadeOver(glass)]),
        oval(cx, 30, 38, 12, glass.light),
        oval(cx, 31.5, 31, 8.5, glass.deep, [
          oval(cx, 31.5 + (1 - full) * 8 + 2, 31, 8.5, contents.main),
        ]),
      ];
    }
    const [top, base] = s.fill;
    const level = base - (base - top) * full;
    const inner = place(
      body.map(([x, y]) => [x - cx, y - 124]),
      cx,
      118.5,
      1
    ).map(([x, y]) => [cx + (x - cx) * 0.84, y]);
    const liquid = cut(inner, [
      area(`M0 ${level}L128 ${level}L128 130L0 130Z`, contents.main, [shadeOver(contents, 0.42)]),
      oval(cx, level, w * 0.86, 6, contents.light, [], 0),
      ...(chunks
        ? [
            [-0.42, 0.42, 14],
            [0.12, 0.36, -10],
            [-0.12, 0.76, 8],
          ].map(([u, v, turn]) =>
            oval(
              cx + w * u,
              level + (base - level) * v,
              w * 0.17,
              w * 0.34,
              contents.light,
              [],
              turn
            )
          )
        : []),
    ]);
    const parts = [
      fill(body, glass.light, [
        shadeOver({ shade: glass.main }, 0.6),
        liquid,
        ...(label && s.label ? mark(...s.label) : []),
      ]),
    ];
    if (s.lid) return [...parts, ...lidOn(s.lid, lid)];
    const [rx, ry, y] = s.open;
    return [
      oval(cx, y, rx, ry, glass.main),
      ...(straw ? [fill(line("M74 60L92 -8", 6), lid.main)] : []),
      ...parts,
      fill(
        line(
          path(
            `M${cx - rx + 2} ${y}C${cx - rx + 2} ${y - ry * 1.3} ${cx + rx - 2} ${y - ry * 1.3} ${cx + rx - 2} ${y}C${cx + rx - 2} ${y + ry * 1.3} ${cx - rx + 2} ${y + ry * 1.3} ${cx - rx + 2} ${y}`
          ),
          4.5
        ),
        glass.main
      ),
      ...(straw ? [fill(line("M80 38L92 -8", 6), lid.main)] : []),
    ];
  },
};
