# Illustrations

Mizen's food illustrations are assembled from shared parts, in the style of the original kitchen artwork. The editable source is in `illustrations/`. The files in `public/assets/illustrations/` are exports, so do not edit them by hand.

Interface icons are separate and come from Solar.

## Add an illustration

1. Open `/illustration-maker` in the app. It works locally and on preview links, and is hidden in production. It opens on every saved icon, grouped under headings. **Infinite grid** repeats them in every direction and shows a name when you point at one. Pick one to start from, or carry on with a changed one under **Continue**.
   - Go through its parts, such as Vessel, Food and Toppings, and tap the colors and pictures. Each picture shows your drawing with that change. Drag toppings and outline points on the drawing itself.
   - The button under a part, such as **Randomize vessel**, changes only that part. Sliders under the pictures set exact measurements, such as the width and depth of a vessel.
   - **Annotate** is for noting what to fix. Turn it on above the icons and pick one, or use the button in the editor. Draw on it with the pens, or press **Comment** and click a part or drag over an area. The left and right arrow keys move between icons. Notes are saved in your browser. **Copy** takes every comment as text, naming the icon, the part, its color and where it is on the canvas. The arrow beside it switches to one image of all the marked icons. When you run the app locally, both are also saved in `.illustration-notes/`, which Git ignores.
   - **Undo** takes back one change at a time.
   - The drawing is also shown at 24 and 48px, with a note on it for any composition rule it breaks.
2. Open the arrow beside **Export** and choose **Copy catalog entry**, which is only there when you run the app locally. Then press **Export** and paste it into `illustrations/catalog.mjs`. Add its id to `shelves` in the same file, under the heading it belongs to.
3. Run `npm run illustrations`.
4. Look at the result at 24px and at full size, on light and dark.
5. Commit the entry and the exported SVG together. The tests fail if an export is out of date or a shape runs off the canvas.

```js
{
  id: "chickpea-curry", name: "Chickpea curry", group: "dish",
  dish: {
    vessel: "bowl", tone: "green",
    food: ["liquid", "yolk"],
    // name, across, front to back, size, turn, color
    accents: [["ball", -0.62, -0.15, 1, 0, "butter"], ["leaf/herb", 0.68, -0.1, 1.05, -35]],
  },
}
```

Changing a shared part updates every illustration that uses it. Check `git diff --stat public/assets/illustrations` to see which ones moved.

## Review and try them out

The maker has two more pages beside **Icons**.

- **Review** goes through the icons one at a time. Swipe right or press the right arrow to accept one. Swipe left or press the left arrow to mark it, with a note on what to change. Filter by batch or section, and open any icon in the editor. An icon that changes after you reviewed it goes back to **To review**, with your note. **Copy notes** copies everything marked in the current filter. When you run the app locally, choices are saved in `.illustration-notes/review.json`. On preview links they stay in your browser.
- **Examples** shows the icons, recipes and branding in place, such as in an ingredient list, on the homepage or as stickers. Open one to switch the recipe, swap its icons, and see it on a phone, on a desktop and in dark. On Recipe, a switch moves the ingredient icons into the text of the directions. **Randomize** puts other icons or another recipe in the open example, while the grid always shows the originals. To add one, add an entry to `examples/scenes.tsx` in `src/components/illustration-maker/`. Mark it `idea` if the app does not have it yet.

![Examples](screenshots/illustration-examples.png)

## How entries work

A tool or ingredient entry lists only what differs from its template, so `tool: { head: "whisk", length: 34 }` is a whisk with a shorter handle. Changing a template updates every entry built on it.

## Shared parts

- **Cookware:** `vessels.mjs` draws the bowl, shallow bowl, steamer, skillet, saucepan and pot with one builder. Each takes a color, width, depth, handles (`none`, `long` or `loops`), `lid` and `fire`. The plate is separate and only takes a color, width and depth.
- **Toppings:** `toppings.mjs` has 11 kinds: ball, cubes, leaf, egg, ring, sauce, strips, rice, wedge, mushroom and dumpling. Name a variant after a slash, such as `leaf/basil`, and change the color to get another food. A ball is a cherry tomato in red and a chickpea in butter.
- **Variants:** foods that come in several forms, such as tomato and egg, are listed together in `variants` in `catalog.mjs`. Add a new form there so it shares a tile in the maker. Small forms such as basil and the fried egg are the topping drawn large, so both change together.
- **Pantry:** `pantry/` has the parts for ingredients, each with a **Form** to choose. `container` covers jars, bottles, cans, cartons, cups and packets. `pile` covers grains, beans, nuts and powders. `leaves` covers leafy greens and herbs. `block` covers cheese, tofu, fish and chocolate. `bunch`, `cluster` and `pod` cover vegetables and berries that grow together. The icons made from them are listed in `pantry/entries.mjs`.
- **Colors:** `palette.mjs` has 19. Use one of them before adding another.

## Style rules

These come from the original artwork.

- **Canvas:** 128 x 128. The subject reaches close to the edge on its longest side.
- **Edges:** no outlines. Shapes look cut from paper, with a small uneven edge that the build adds.
- **Tones:** each material has a main tone and one shade. Use a third tone only for a rim, an inside wall, or a small detail. No gradients.
- **Light:** comes from the upper left. The shade sits on the right, or as a short curved mark at the lower right of a round shape.
- **View:** vessels are seen from slightly above, so the rim is an ellipse and the inside back wall is the darkest tone.
- **Shapes:** hand-drawn, not geometric. Avoid perfect ellipses, mirrored halves and square corners, and let shading marks swell in the middle with rounded ends.
- **Joins:** one part goes cleanly under the other. A knife handle ends under the metal collar. Whisk wires and rolling pin handles tuck in behind.
- **Details:** use three dots, seeds, grains or spots, and make them large enough to see at 24px. Salt and pepper are the exception, as only many tiny grains read as either. Keep those in the next tone of the same color so they blend in. Leave out any line the icon still reads without, such as extra fins, folds and creases.
- **Shadows:** draw them as an area along the right side that carries on around the bottom, never as a line down the middle. On a blade it follows the cutting edge. On cut fruit it crosses the slices too. Keep them narrow, about a quarter of the width.
- **Highlights:** fruit and vegetables get one short highlight on the upper left, in the light tone. Skip it where light lines already do the job, such as on an onion, and on cooked meat.
- **Corners:** round them slightly, including where a curve meets a flat base, such as a mushroom cap. Fruit does not end in a sharp point.
- **Thin shapes:** make them thicker than in life so they hold up at 24px and match the rounder foods, such as a chili, carrot or cucumber.
- **Same food, same color:** every egg white is `shell` and every yolk is `yolk`, in all of its forms.
- **Telling foods apart:** give each one the feature people know it by, such as the pale rib of a lettuce leaf.
- **Small parts:** keep them to one tone, such as carrot tops, stems and a spatula handle.
- **No grids:** nothing in nature lines up. When a piece repeats, such as a kernel, berry, seed, scale or chip, change its size, turn and spacing. Bend straight lines, such as the skin of a pineapple. If you can see rows, columns or a ring, move the pieces.
- **Pairs:** make one larger than the other, such as cherries.
- **How many:** draw nuts, beans, chips and tubes of pasta big and in threes. Draw one sausage and one strip of bacon. Draw a dozen grains on a heap, not a full covering. Draw one to three leaves, not a bunch.
- **Heaps:** low and rounded with an uneven edge, not a cone.
- **Chunky stems:** no thin or splayed legs. Use three wide stems before five thin ones, and keep roots and stalks short so the food is what you notice.
- **Lean:** tilt upright produce a little to the right, and give long vegetables a slight curve.
- **Gaps in groups:** pieces that grow on one stem, such as grapes and the beads of a raspberry, have the deep tone behind them. The background never shows between them.
- **Leaves on fruit:** tuck in behind the fruit, not over it.
- **Ties:** vegetables are not held together with a band. Bundles of dry pasta can be.
- **Highlights on groups:** light a few of the pieces, not all of them. On a leaf, keep the highlight against the edge.
- **Marks stop short:** score lines and grill marks end before the edge, with a little space on both sides.
- **Lines of one kind:** keep them one color, such as both creases of a pepper.
- **Liquid:** its surface sits in the wide part of a bottle, below the neck, with space above it. An open glass is tinted inside the rim.
- **Labels:** bend with the can or jar they are on.
- **Cheese:** a wedge has holes on its top as well as its side, and no upright shadow, since that reads as another corner.
- **Texture:** plain blocks need one small sign of what they are, such as holes in cheese, dots on tofu, scales on fish skin or a shine on ice.
- **Look-alikes:** a small version of another food needs a feature of its own. Brussels sprouts show one cut in half, so they are not little cabbages.
- **True colors:** match the food people picture. Raw chicken is pink, peaches are pale with a blush, pistachios and cashews are tan, and a loaf is brown while a baguette is tan.
- **Packaging:** when a food has no clear shape, draw the pack people know, such as the tub and knife of cream cheese or the bag around mozzarella.
- **Tools:** run from lower left to upper right with the working end on top.
- **Color:** cookware is blue, plates are cream, wood is orange. Bowls can be any palette color.

## Composition rules

- **Layer order:** handle, vessel, food form, tool, accents. Accents run back to front.
- **Placement:** accents use positions from -1 to 1 on the food surface, so they still fit if the vessel changes.
- **Clipping:** food is cut by the front rim of a bowl or pan. It can rise above the back rim. Plates do not cut food.
- **Density:** three to seven accents, of at most three kinds, or five in a shallow bowl. More turns to noise at 24px.
- **Variety:** when a topping repeats, change its size, turn and spacing. If most of a dish is one color, add a second one. Meat is matte, so it gets no highlight.
- **No faces:** two round toppings side by side above a curved strip look like eyes and a mouth. Group them to one side instead.
- **Contrast:** the bowl must differ from the food. Do not put red soup in a red bowl or rice on a cream plate.
- **Optical fixes:** adjust the size or position of one accent in the catalog entry. If the shared part looks wrong everywhere, change the part.

| Food form | Bowl | Plate                 | Skillet | Saucepan   |
| --------- | ---- | --------------------- | ------- | ---------- |
| Liquid    | Yes  | No                    | Yes     | Yes        |
| Noodles   | Yes  | Yes                   | Yes     | Too narrow |
| Rice      | Yes  | Needs a colored plate | Yes     | Too narrow |
| Salad     | Yes  | Yes                   | No      | No         |

A **shallow bowl** takes the same food as a bowl and shows more of it. A **steamer** is for dumplings and buns, so leave its food set to none.

## Tools and ingredients

**Tools** are a handle plus a head: spoon, whisk, knife, rolling pin, spatula or fork. Only proportions matter, so a longer handle makes the head smaller. The outlines were measured from the original spoon, whisk, knife and rolling pin.

**Ingredients** come from three families. The shade, skin lines and center follow the outline when it changes.

- **Round:** tomato, onion, garlic, lemon, apple, pear, potato.
- **Long:** carrot, cucumber, chili.
- **Cut in half:** egg, avocado, orange. Citrus has six segments.

**Amount** shows one, two or three of an ingredient, or of a food in `drawings.mjs`. Use `amount: 2` in an entry instead of drawing a pair as a new icon.

The **Wobble** slider makes a round or halved food less even. Use it on anything that looks like a perfect ellipse.

## Drawings

Things with their own outline are drawn one at a time in `illustrations/drawings.mjs`, such as the ruler, recipe book, fish and croissant.

Their outlines are fixed, but the maker can change the color of each material, the size, the lean and the edge. The ruler and measuring cup also have a slider for the number of marks. The egg timer has one for its minutes, which sets both the number and the red wedge. The recipe book can be open or closed. Each page can hold text, a list, a picture, both or nothing, and there are eight pictures to choose from. Pictures are reprinted in the paper and print colors of the book. To add a picture, add it to `DISHES`. An entry lists only what differs, such as `drawing: { shape: "fish", back: "green" }`.

Some foods and dishes follow two reference sheets in the Mizen Designs Figma file. They are marked `figma` in the catalog.

## Pantry and ingredient names

![Every pantry icon](screenshots/illustrations-pantry.png)

`ingredientIcon(name)` in `src/lib/ingredient-icon.ts` returns the id of the closest icon for an ingredient as a recipe writes it, such as "2 cloves of garlic, minced". It always returns one. An unknown name gets the measuring cup.

If a name picks the wrong icon, add the name to the list of the icon it should have, then add a case to `ingredient-icon.test.ts`. The longest phrase wins, and the last one wins between equals, so "chicken stock" is stock. General words such as "cheese" and "nuts" only count when nothing more exact is in the name. Draw a new icon only when no existing one is close.

## Rebuilt originals

|                 | Original                                                                      | Rebuilt                                                                           |
| --------------- | ----------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| Tomato          | <img src="../public/assets/brand-icons/tomato.png" height="56" alt="">        | <img src="../public/assets/illustrations/tomato.svg" height="56" alt="">          |
| Egg             | <img src="../public/assets/brand-icons/egg.png" height="56" alt="">           | <img src="../public/assets/illustrations/egg.svg" height="56" alt="">             |
| Plate           | <img src="../public/assets/brand-icons/plate.png" height="56" alt="">         | <img src="../public/assets/illustrations/plate.svg" height="56" alt="">           |
| Saucepan        | <img src="../public/assets/brand-icons/saucepan.png" height="56" alt="">      | <img src="../public/assets/illustrations/saucepan.svg" height="56" alt="">        |
| Wooden spoon    | <img src="../public/assets/brand-icons/wooden-spoon.png" height="56" alt="">  | <img src="../public/assets/illustrations/wooden-spoon.svg" height="56" alt="">    |
| Whisk           | <img src="../public/assets/brand-icons/whisk.png" height="56" alt="">         | <img src="../public/assets/illustrations/whisk.svg" height="56" alt="">           |
| Prep knife      | <img src="../public/assets/icon-prep.png" height="56" alt="">                 | <img src="../public/assets/illustrations/knife.svg" height="56" alt="">           |
| Rolling pin     | <img src="../public/assets/brand-icons/rolling-pin.png" height="56" alt="">   | <img src="../public/assets/illustrations/rolling-pin.svg" height="56" alt="">     |
| Ruler           | <img src="../public/assets/brand-icons/ruler.png" height="56" alt="">         | <img src="../public/assets/illustrations/ruler.svg" height="56" alt="">           |
| Measuring cup   | <img src="../public/assets/brand-icons/measuring-cup.png" height="56" alt=""> | <img src="../public/assets/illustrations/measuring-cup.svg" height="56" alt="">   |
| Egg timer       | <img src="../public/assets/brand-icons/egg-timer.png" height="56" alt="">     | <img src="../public/assets/illustrations/egg-timer.svg" height="56" alt="">       |
| Recipe book     | <img src="../public/assets/hero-book.svg" height="56" alt="">                 | <img src="../public/assets/illustrations/recipe-book.svg" height="56" alt="">     |
| Pot on the fire | <img src="../public/assets/hero-pot.svg" height="56" alt="">                  | <img src="../public/assets/illustrations/pot-on-the-fire.svg" height="56" alt=""> |
| Cutting board   | <img src="../public/assets/brand-icons/cutting-board.png" height="56" alt=""> | <img src="../public/assets/illustrations/cutting-board.svg" height="56" alt="">   |
| Frying pan      | <img src="../public/assets/icon-cook.svg" height="56" alt="">                 | <img src="../public/assets/illustrations/frying-pan.svg" height="56" alt="">      |

## New illustrations

|                                                                                                    |                                                                                                    |                                                                                                    |
| -------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| <img src="../public/assets/illustrations/pot.svg" height="72" alt=""><br>Pot                       | <img src="../public/assets/illustrations/spatula.svg" height="72" alt=""><br>Spatula               | <img src="../public/assets/illustrations/fork.svg" height="72" alt=""><br>Fork                     |
| <img src="../public/assets/illustrations/tomato-soup.svg" height="72" alt=""><br>Tomato soup       | <img src="../public/assets/illustrations/ramen.svg" height="72" alt=""><br>Ramen                   | <img src="../public/assets/illustrations/rice-bowl.svg" height="72" alt=""><br>Rice bowl           |
| <img src="../public/assets/illustrations/chickpea-curry.svg" height="72" alt=""><br>Chickpea curry | <img src="../public/assets/illustrations/green-salad.svg" height="72" alt=""><br>Green salad       | <img src="../public/assets/illustrations/meatballs.svg" height="72" alt=""><br>Meatballs in sauce  |
| <img src="../public/assets/illustrations/fried-eggs.svg" height="72" alt=""><br>Fried eggs         | <img src="../public/assets/illustrations/vegetable-stew.svg" height="72" alt=""><br>Vegetable stew | <img src="../public/assets/illustrations/pancake-batter.svg" height="72" alt=""><br>Pancake batter |
| <img src="../public/assets/illustrations/red-onion.svg" height="72" alt=""><br>Red onion           | <img src="../public/assets/illustrations/garlic.svg" height="72" alt=""><br>Garlic                 | <img src="../public/assets/illustrations/lemon.svg" height="72" alt=""><br>Lemon                   |
| <img src="../public/assets/illustrations/apple.svg" height="72" alt=""><br>Apple                   | <img src="../public/assets/illustrations/pear.svg" height="72" alt=""><br>Pear                     | <img src="../public/assets/illustrations/potato.svg" height="72" alt=""><br>Potato                 |
| <img src="../public/assets/illustrations/carrot.svg" height="72" alt=""><br>Carrot                 | <img src="../public/assets/illustrations/cucumber.svg" height="72" alt=""><br>Cucumber             | <img src="../public/assets/illustrations/chili.svg" height="72" alt=""><br>Chili                   |
| <img src="../public/assets/illustrations/avocado.svg" height="72" alt=""><br>Avocado half          | <img src="../public/assets/illustrations/orange-half.svg" height="72" alt=""><br>Orange half       | <img src="../public/assets/illustrations/pasta-marinara.svg" height="72" alt=""><br>Pasta marinara |
| <img src="../public/assets/illustrations/taco.svg" height="72" alt=""><br>Taco                     | <img src="../public/assets/illustrations/greek-salad.svg" height="72" alt=""><br>Greek salad       | <img src="../public/assets/illustrations/croissant.svg" height="72" alt=""><br>Croissant           |
| <img src="../public/assets/illustrations/potato-soup.svg" height="72" alt=""><br>Potato soup       | <img src="../public/assets/illustrations/salmon-nigiri.svg" height="72" alt=""><br>Salmon nigiri   | <img src="../public/assets/illustrations/bibimbap.svg" height="72" alt=""><br>Bibimbap             |
| <img src="../public/assets/illustrations/dumplings.svg" height="72" alt=""><br>Steamed dumplings   | <img src="../public/assets/illustrations/poke-bowl.svg" height="72" alt=""><br>Poke bowl           | <img src="../public/assets/illustrations/eggs.svg" height="72" alt=""><br>Eggs                     |
| <img src="../public/assets/illustrations/steak.svg" height="72" alt=""><br>Steak                   | <img src="../public/assets/illustrations/drumstick.svg" height="72" alt=""><br>Drumstick           | <img src="../public/assets/illustrations/fish.svg" height="72" alt=""><br>Fish                     |
| <img src="../public/assets/illustrations/noodle-nest.svg" height="72" alt=""><br>Noodle nest       | <img src="../public/assets/illustrations/crab.svg" height="72" alt=""><br>Crab                     | <img src="../public/assets/illustrations/shrimp.svg" height="72" alt=""><br>Shrimp                 |
| <img src="../public/assets/illustrations/salt-shaker.svg" height="72" alt=""><br>Salt shaker       | <img src="../public/assets/illustrations/whole-egg.svg" height="72" alt=""><br>Whole egg           | <img src="../public/assets/illustrations/fried-egg.svg" height="72" alt=""><br>Fried egg           |
| <img src="../public/assets/illustrations/cherry-tomato.svg" height="72" alt=""><br>Cherry tomato   | <img src="../public/assets/illustrations/tomato-wedge.svg" height="72" alt=""><br>Tomato wedge     | <img src="../public/assets/illustrations/basil.svg" height="72" alt=""><br>Basil                   |
| <img src="../public/assets/illustrations/herb.svg" height="72" alt=""><br>Herb leaf                | <img src="../public/assets/illustrations/lettuce.svg" height="72" alt=""><br>Lettuce               | <img src="../public/assets/illustrations/mushroom.svg" height="72" alt=""><br>Mushroom             |
| <img src="../public/assets/illustrations/pepper-shaker.svg" height="72" alt=""><br>Pepper shaker   |                                                                                                    |                                                                                                    |

## Original artwork

The 12 files in `brand-icons/` were cut from the splash screen images in `splash/`. No layered design file is in the repository. `src/lib/brand-icons.ts` is the list the app reads.

|                                                                               | Name              | File in `public/assets/`        | Format                    | Family             | Used in                                                                        |
| ----------------------------------------------------------------------------- | ----------------- | ------------------------------- | ------------------------- | ------------------ | ------------------------------------------------------------------------------ |
| <img src="../public/assets/hero-book.svg" height="40" alt="">                 | Recipe book       | `hero-book.svg`                 | SVG, 244 x 173            | Custom             | Homepage heading, homepage stickers, empty states                              |
| <img src="../public/assets/hero-pot.svg" height="40" alt="">                  | Pot               | `hero-pot.svg`                  | SVG, 248 x 204            | Vessel, custom     | Homepage heading, homepage stickers, empty states. Same file in `get-started/` |
| <img src="../public/assets/icon-prep.png" height="40" alt="">                 | Prep knife        | `icon-prep.png`                 | PNG, 360 x 360            | Tool               | Prep tab at 24px, homepage stickers. Same file in `get-started/`               |
| <img src="../public/assets/icon-cook.svg" height="40" alt="">                 | Cook pan          | `icon-cook.svg`                 | SVG, 2048 x 2048          | Vessel             | Cook tab at 24px, empty states. Same file in `get-started/`                    |
| <img src="../public/assets/icons/Fish%20Logo.svg" height="40" alt="">         | Mizen fish        | `icons/Fish Logo.svg`           | SVG, 387 x 338 (also PNG) | Custom, brand mark | App icon mark                                                                  |
| <img src="../public/assets/brand-icons/cutting-board.png" height="40" alt=""> | Cutting board     | `brand-icons/cutting-board.png` | PNG, 259 x 264            | Tool               | Listed for stickers, not placed on a page                                      |
| <img src="../public/assets/brand-icons/egg-timer.png" height="40" alt="">     | Egg timer         | `brand-icons/egg-timer.png`     | PNG, 212 x 262            | Custom             | Listed for stickers, not placed on a page                                      |
| <img src="../public/assets/brand-icons/egg.png" height="40" alt="">           | Egg               | `brand-icons/egg.png`           | PNG, 289 x 360            | Ingredient         | Homepage stickers                                                              |
| <img src="../public/assets/brand-icons/measuring-cup.png" height="40" alt=""> | Measuring cup     | `brand-icons/measuring-cup.png` | PNG, 267 x 208            | Tool               | Listed for stickers, not placed on a page                                      |
| <img src="../public/assets/brand-icons/plate.png" height="40" alt="">         | Plate             | `brand-icons/plate.png`         | PNG, 360 x 188            | Vessel             | Listed for stickers, not placed on a page                                      |
| <img src="../public/assets/brand-icons/rolling-pin.png" height="40" alt="">   | Rolling pin       | `brand-icons/rolling-pin.png`   | PNG, 270 x 247            | Tool               | Homepage stickers                                                              |
| <img src="../public/assets/brand-icons/ruler.png" height="40" alt="">         | Ruler             | `brand-icons/ruler.png`         | PNG, 130 x 360            | Tool               | Listed for stickers, not placed on a page                                      |
| <img src="../public/assets/brand-icons/saucepan.png" height="40" alt="">      | Saucepan          | `brand-icons/saucepan.png`      | PNG, 285 x 214            | Vessel             | Homepage stickers                                                              |
| <img src="../public/assets/brand-icons/skillet-eggs.png" height="40" alt="">  | Skillet with eggs | `brand-icons/skillet-eggs.png`  | PNG, 263 x 250            | Dish               | Listed for stickers, not placed on a page                                      |
| <img src="../public/assets/brand-icons/tomato.png" height="40" alt="">        | Tomato            | `brand-icons/tomato.png`        | PNG, 340 x 360            | Ingredient         | Homepage stickers                                                              |
| <img src="../public/assets/brand-icons/whisk.png" height="40" alt="">         | Whisk             | `brand-icons/whisk.png`         | PNG, 244 x 271            | Tool               | Homepage stickers                                                              |
| <img src="../public/assets/brand-icons/wooden-spoon.png" height="40" alt="">  | Wooden spoon      | `brand-icons/wooden-spoon.png`  | PNG, 259 x 271            | Tool               | Listed for stickers, not placed on a page                                      |
