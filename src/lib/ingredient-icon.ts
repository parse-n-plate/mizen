/**
 * Finds the closest illustration for an ingredient as a recipe writes it, such as
 * "2 cloves of garlic, minced". Every name gets one, so a list never has a gap.
 *
 * Each icon lists the words it answers to. Words are matched whole and in the singular,
 * the longest phrase wins, and the last one wins between equals: "chicken stock" is stock.
 */
const NAMES: Record<string, string> = {
  // Vegetables
  tomato: "tomato, beef tomato, tomatillo, heirloom tomato, sun dried tomato",
  "cherry-tomato": "cherry tomato, grape tomato, plum tomato, baby plum tomato, vine tomato",
  carrot: "carrot, parsnip",
  cucumber: "cucumber, persian cucumber",
  potato:
    "potato, potatoe, yukon gold, russet, hash brown, tater tot, taro, jerusalem artichoke, sunchoke, breadfruit, fry, fries, french fry",
  "sweet-potato": "sweet potato, yam, cassava, yuca, yucca, yautia, plantain",
  "red-onion": "red onion, shallot, challot",
  "yellow-onion": "onion, white onion, yellow onion, sweet onion, brown onion, pearl onion",
  garlic: "garlic, garlic clove, clove of garlic, clove garlic, garlic bulb",
  ginger:
    "ginger, galangal, ginger root, fresh turmeric, turmeric root, horseradish, wasabi, ginger paste, ginger garlic paste",
  chili:
    "chili, chilli, chile, chilly, red chili, red chilli, thai chili, bird eye chili, scotch bonnet, habanero, cayenne chili, ancho, chipotle, guajillo, chillies, dried chili, dried chilli, dried red chilli, habanero pepper",
  "green-chili":
    "green chili, green chilli, jalapeno, serrano, serrano pepper, poblano, padron pepper, shishito, banana pepper, pepperoncini, okra",
  "bell-pepper":
    "bell pepper, peppers, red pepper, red bell pepper, sweet red pepper, sweet pepper, romano pepper, capsicum, pimento, roasted pepper, roasted red pepper, peppadew, mixed pepper",
  "green-bell-pepper": "green pepper, green bell pepper",
  "yellow-bell-pepper": "yellow pepper, orange pepper, yellow bell pepper, orange bell pepper",
  mushroom: "mushroom, shiitake, portobello, cremini, porcini, enoki, chanterelle, truffle",
  broccoli: "broccoli, broccolini, broccoli rabe, rapini, broccoli floret",
  cauliflower: "cauliflower, romanesco",
  corn: "corn, sweetcorn, corn on the cob, corn kernel, creamed corn, hominy, baby corn",
  peas: "pea, petit pois, snow pea, sugar snap pea, snap pea, mangetout, green pea",
  "green-beans":
    "green bean, string bean, runner bean, long bean, french bean, haricot vert, bean sprout, beansprout, sprout, bamboo shoot, water chestnut, palm heart, heart of palm",
  edamame: "edamame, broad bean, fava bean, soya bean, soybean, lima bean",
  asparagus: "asparagus",
  celery: "celery, celeriac, celery root, celery stick, celery stalk, fennel, fennel bulb, rhubarb",
  scallions:
    "scallion, spring onion, green onion, chive, lemongrass, lemon grass, ramp, garlic chive",
  leek: "leek",
  eggplant: "eggplant, egg plant, aubergine",
  zucchini: "zucchini, courgette, marrow, summer squash",
  pumpkin: "pumpkin, squash, acorn squash, kabocha",
  "butternut-squash": "butternut squash, butternut",
  beet: "beet, beetroot",
  radish: "radish, daikon, turnip, swede, rutabaga, kohlrabi",
  artichoke: "artichoke, artichoke heart",
  olives: "olive, green olive",
  "black-olives": "black olive, kalamata, kalamata olive",
  cabbage:
    "cabbage, napa cabbage, savoy cabbage, iceberg, iceberg lettuce, chinese leaf, coleslaw, slaw mix, vegetable, radicchio, endive",
  "red-cabbage": "red cabbage, purple cabbage",
  "brussels-sprouts": "brussels sprout, brussel sprout",
  "bok-choy":
    "bok choy, bok choi, pak choi, pak choy, pak koi, chinese broccoli, gai lan, choy sum",
  // Leaves and herbs
  lettuce:
    "lettuce, butter lettuce, salad, little gem, salad leaf, mixed green, salad green, spring mix, microgreen",
  romaine: "romaine, cos lettuce",
  spinach: "spinach, morning glory, sorrel, callaloo, mulukhiyah",
  kale: "kale, cavolo nero, nettle",
  chard: "chard, collard, collard green, beet green, mustard green",
  arugula: "arugula, rocket, watercress, dandelion",
  basil: "basil, basil leaf, thai basil",
  parsley: "parsley, chervil, flat leaf parsley",
  cilantro: "cilantro, coriander, coriander leaf, cilantro leaf, fresh coriander",
  mint: "mint, lemon balm, shiso, perilla",
  herb: "herb, sage, leaf, mixed herb, fresh herb, bouquet garni, vine leaf, grape leaf, banana leaf, epazote",
  "bay-leaf": "bay leaf, bay, curry leaf, lime leaf, kaffir lime leaf, makrut lime leaf, pandan",
  rosemary: "rosemary, dill, tarragon, lavender, fennel frond",
  thyme: "thyme, oregano, marjoram, savory, savoury",
  // Fruit
  apple: "apple, granny smith, quince, cooking apple",
  pear: "pear",
  lemon: "lemon, lemon juice, lemon zest, lemon peel, citrus, yuzu, preserved lemon",
  lime: "lime, lime juice, lime zest, key lime",
  orange:
    "orange, orange zest, orange peel, mandarin, tangerine, clementine, satsuma, mixed peel, candied peel",
  "orange-half": "grapefruit, blood orange",
  avocado: "avocado, avacado, guacamole",
  banana: "banana",
  strawberry: "strawberry, berry, mixed berry",
  raspberry: "raspberry",
  blackberry: "blackberry, mulberry, boysenberry",
  blueberries: "blueberry, blackcurrant, elderberry, juniper berry, saskatoon berry, acai",
  cranberries: "cranberry, redcurrant, goji berry, lingonberry",
  cherries: "cherry, glace cherry, maraschino cherry, sour cherry",
  grapes: "grape, red grape",
  "green-grapes": "green grape, white grape, gooseberry",
  peach: "peach, apricot, nectarine",
  plum: "plum, fig, passion fruit, prune, passionfruit, fruit",
  mango: "mango, papaya, persimmon",
  pineapple: "pineapple",
  watermelon: "watermelon",
  melon: "melon, cantaloupe, honeydew, casaba, cassaba",
  kiwi: "kiwi, kiwifruit",
  pomegranate: "pomegranate, pomegranate seed",
  coconut: "coconut, desiccated coconut, shredded coconut, coconut flake, lychee, longan",
  raisins:
    "raisin, sultana, currant, date, dried fruit, dried cherry, dried cranberry, dried apricot, fruit mix, tamarind, mincemeat",
  // Meat and seafood
  steak:
    "beef, steak, veal, lamb, venison, brisket, sirloin, ribeye, meat, pork, pork chop, lamb chop, goat meat, oxtail, short rib, rib, kidney, liver, tripe, chuck, roast, bison, rabbit, pork belly, tenderloin, filet mignon, pork shoulder, shank, trotter, ham hock",
  drumstick:
    "chicken, chicken leg, chicken thigh, chicken wing, drumstick, turkey, duck, goose, poultry, wing, thigh, quail, frog leg",
  "chicken-breast":
    "chicken breast, chicken tender, chicken fillet, turkey breast, duck breast, chicken cutlet",
  "ground-meat":
    "ground beef, ground pork, ground turkey, ground chicken, ground lamb, ground meat, mince, minced meat, minced beef, minced pork, minced lamb, beef mince, minced steak, shredded meat, meatball, burger patty, patty, plant based meat, impossible",
  bacon:
    "bacon, pancetta, lardon, prosciutto, ham, parma ham, serrano ham, jamon, guanciale, speck, corned beef, pastrami, gammon",
  sausages:
    "sausage, bratwurst, kielbasa, hot dog, frankfurter, andouille, black pudding, morcilla, kabano, doner",
  salami: "salami, pepperoni, chorizo, mortadella, soppressata, nduja, deli meat, cold cut",
  "salmon-fillet": "salmon, trout, smoked salmon, arctic char",
  "white-fish":
    "cod, white fish, haddock, tilapia, halibut, sea bass, bass, fish fillet, snapper, monkfish, hake, catfish, sole, flounder, swordfish, mahi mahi, barramundi, pollock",
  fish: "fish, mackerel, sardine, anchovy, herring, pilchard, branzino, bream",
  shrimp: "shrimp, prawn, langoustine, crawfish, crayfish, squid, calamari, octopus, seafood",
  crab: "crab, lobster, surimi",
  clams: "clam, mussel, oyster, cockle, conch, shellfish",
  scallops: "scallop, abalone",
  nori: "nori, seaweed, kombu, kelp, wakame, dashi",
  // Eggs, dairy and tofu
  "whole-egg": "egg, eggs, egg wash, free range egg, egg white, egg substitute",
  egg: "egg yolk, yolk, boiled egg, hard boiled egg, soft boiled egg",
  milk: "milk, whole milk, skimmed milk",
  "milk-carton":
    "buttermilk, oat milk, almond milk, soy milk, soya milk, rice milk, plant milk, vegetable milk, kefir, horchata, half and half",
  cream:
    "cream, heavy cream, double cream, single cream, whipping cream, whipped cream, creamer, malai",
  yogurt:
    "yogurt, yoghurt, sour cream, soured cream, creme fraiche, fromage frais, quark, skyr, labneh, custard, pudding, cottage cheese, ricotta, mascarpone, clotted cream",
  butter:
    "butter, margarine, ghee, shortening, lard, suet, tallow, fat, vegan butter, shea butter, goose fat, duck fat, lamb fat, bacon fat, bacon grease",
  cheddar:
    "cheddar, cheese, american cheese, colby, monterey jack, pepper jack, red leicester, gouda, cheese slice, cheese curd, velveeta, mexican cheese, vasterbottensost",
  parmesan:
    "parmesan, parmigiano, parmigiano reggiano, pecorino, romano, grana padano, manchego, asiago, nutritional yeast, cotija",
  "swiss-cheese":
    "swiss cheese, gruyere, emmental, emmentaler, provolone, fontina, comte, raclette, havarti, blue cheese, gorgonzola, stilton, roquefort",
  mozzarella: "mozzarella, burrata, bocconcini",
  feta: "feta, goat cheese, goat s cheese, halloumi, queso fresco, bryndza, paneer, brie, camembert",
  "cream-cheese": "cream cheese, neufchatel, boursin, philadelphia",
  tofu: "tofu, tempeh, seitan, bean curd, marshmallow",
  "ice-cream": "ice cream, gelato, sorbet, sherbet, frozen yogurt",
  // Bread, dough and pasta
  bread:
    "bread, sourdough, brioche, loaf, challah, focaccia, cornbread, muffin, cake, pound cake, christmas pudding, waffle",
  "bread-slice":
    "toast, bread slice, slice of bread, white bread, sandwich bread, stale bread, crouton",
  baguette: "baguette, ciabatta, french bread, crusty bread, hoagie",
  bun: "bun, bread roll, roll, burger bun, hamburger bun, hot dog bun, slider bun, bagel, english muffin",
  tortilla:
    "tortilla, pita, naan, flatbread, wrap, taco shell, roti, chapati, lavash, pancake, crepe, wonton, wonton wrapper, wonton skin, rice paper, spring roll wrapper, egg roll wrapper, wrapper, injera, tostada, poppadom, pita bread, naan bread, egg roll",
  dough:
    "dough, pastry, puff pastry, filo, phyllo, pie crust, shortcrust, pizza dough, pizza base, pie shell, marzipan, almond paste, biscuit dough, falafel, fondant",
  croissant: "croissant, crescent roll",
  spaghetti: "spaghetti, linguine, linguini, bucatini, angel hair, capellini, vermicelli pasta",
  penne:
    "pasta, penne, rigatoni, macaroni, ziti, fusilli, rotini, farfalle, bowtie, orzo, shell pasta, lasagne, lasagna, ravioli, tortellini, gnocchi, orecchiette, cavatappi, ditalini, conchiglie, elbow pasta, paccheri, cannelloni, fideo",
  "noodle-nest":
    "noodle, ramen, udon, soba, vermicelli, rice noodle, egg noodle, glass noodle, tagliatelle, fettuccine, pappardelle, pad thai noodle, rice stick, shirataki, sevaiiya, knafeh",
  dumplings: "dumpling, gyoza, potsticker, pierogi",
  // Grains, beans, nuts and seeds
  rice: "rice, basmati, jasmine rice, arborio, risotto, sushi rice, rice cereal, rice krispies",
  oats: "oat, oatmeal, porridge, granola, muesli, cereal, cornflake, wheat germ, bran",
  quinoa:
    "quinoa, bulgur, bulgar, couscous, barley, farro, freekeh, millet, buckwheat, grain, wheat berry, spelt, rye, amaranth, sorghum, teff, whole wheat, fenugreek",
  breadcrumbs:
    "breadcrumb, bread crumb, panko, cracker crumb, graham cracker crumb, crumb, stuffing mix",
  chickpeas: "chickpea, garbanzo, garbanzo bean, hazelnut, hazlenut, macadamia, chestnut",
  "kidney-beans":
    "kidney bean, red bean, pinto bean, bean, adzuki, borlotti bean, cranberry bean, chili bean",
  "black-beans": "black bean, fermented black bean",
  "white-beans":
    "white bean, cannellini, cannellini bean, navy bean, great northern bean, butter bean, haricot bean, black eyed pea, mung bean",
  lentils: "lentil, dal, daal, dahl, split pea, toor dal, urad",
  almonds:
    "almond, nut, brazil nut, flaked almond, slivered almond, pine nut, mixed nut, trail mix, pumpkin seed, pepita, sunflower seed",
  walnuts: "walnut, pecan",
  peanuts: "peanut, peanut brittle",
  cashews: "cashew",
  pistachios: "pistachio",
  "sesame-seeds":
    "sesame seed, sesame, seed, mustard seed, hemp seed, everything bagel seasoning, psyllium",
  "chia-seeds":
    "chia, chia seed, poppy seed, flax, flaxseed, flax seed, linseed, nigella, black sesame, black sesame seed, khus khus, flax egg",
  // Baking
  flour:
    "flour, cornflour, corn flour, plain flour, protein powder, pancake mix, cake mix, bread mix, semolina, farine",
  sugar:
    "sugar, caster sugar, icing sugar, powdered sugar, sweetener, stevia, erythritol, starch, cornstarch, corn starch, arrowroot, tapioca, meringue, milk powder, whey, xanthan gum, sprinkle, frosting, icing, monk fruit",
  "brown-sugar":
    "brown sugar, muscovado, demerara, demerara sugar, turbinado, palm sugar, coconut sugar, coco sugar, jaggery, panela, papelon, piloncillo, dark brown sugar, muscovado sugar, brown soft sugar, light brown sugar",
  cornmeal: "cornmeal, polenta, grit, masa, masa harina, masarepa",
  cocoa: "cocoa, cocoa powder, cacao, espresso powder, instant coffee",
  "baking-powder": "baking powder, custard powder, malt powder",
  "baking-soda": "baking soda, bicarbonate, bicarbonate of soda, bicarb, cream of tartar",
  yeast: "yeast, gelatin, gelatine, pectin, agar, jello, instant pudding",
  chocolate:
    "chocolate, chocolate bar, candy bar, mars bar, white chocolate, milk chocolate, nougatine, toffee, turkish delight, candy, fudge",
  "chocolate-chips": "chocolate chip, dark chocolate chip, white chocolate chip, butterscotch chip",
  vanilla:
    "vanilla, vanilla extract, vanilla essence, vanilla bean, vanilla pod, vanilla paste, extract, essence, food coloring, food colouring, rose water, blossom water, orange blossom water, liquid smoke, bitters, almond extract, vanilla bean paste",
  cookie:
    "cookie, biscuit, cracker, graham cracker, oreo, ladyfinger, digestive, pretzel, wafer, gingersnap, ice cream cone, chip, tortilla chip, potato chip, popcorn",
  // Spices and seasoning
  "salt-shaker":
    "salt, sea salt, kosher salt, msg, table salt, onion salt, celery salt, garlic salt",
  "pepper-shaker":
    "pepper, black pepper, white pepper, peppercorn, sichuan pepper, szechuan pepper, sichuan peppercorn, szechuan peppercorn, ground pepper",
  paprika:
    "paprika, cayenne, cayenne pepper, chili powder, chilli powder, chile powder, red pepper flake, chili flake, chilli flake, pepper flake, saffron, sumac, gochugaru, aleppo pepper, pul biber, annatto, achiote, crushed red pepper, tajin, sazon",
  turmeric:
    "turmeric, curry powder, curry, mustard powder, ground mustard, dry mustard, ground turmeric",
  "ground-spice":
    "spice, cumin, ground cumin, ground coriander, coriander seed, garam masala, masala, allspice, nutmeg, ground cinnamon, ground ginger, five spice, five spice powder, seasoning, powder, rub, ras el hanout, cajun, taco seasoning, jerk, mace, cardamom, ground clove, baharat, berbere, cumin seed, caraway, caraway seed, fennel seed, pumpkin pie spice, mixed spice, panch poran, mahleb, bouillon powder, asafoetida, cardomom",
  "dried-herbs":
    "dried herb, italian seasoning, herbes de provence, dried oregano, dried basil, dried thyme, dried parsley, dried dill, dried mint, dried rosemary, za atar, zaatar, poultry seasoning, ranch seasoning, matcha",
  "garlic-powder":
    "garlic powder, onion powder, granulated garlic, garlic granule, ground onion, onion flake",
  cinnamon: "cinnamon, cinnamon stick, cinnamon bark, licorice",
  "star-anise": "star anise, anise, clove, whole clove, whole spice",
  // Oils, sauces and spreads
  "olive-oil": "olive oil, extra virgin olive oil, evoo, avocado oil, truffle oil",
  "vegetable-oil":
    "oil, vegetable oil, canola oil, sunflower oil, rapeseed oil, peanut oil, cooking spray, coconut oil, grapeseed oil, neutral oil, nonstick spray",
  "sesame-oil": "sesame oil, sesame seed oil, chili oil, chilli oil",
  vinegar:
    "vinegar, white vinegar, rice vinegar, cider vinegar, apple cider vinegar, white wine vinegar, mirin, brine, pickle juice",
  "red-vinegar":
    "balsamic, balsamic vinegar, red wine vinegar, malt vinegar, sherry vinegar, balsamic glaze",
  "soy-sauce":
    "soy sauce, tamari, soy, shoyu, coconut amino, liquid amino, fish sauce, worcestershire, worcestershire sauce, oyster sauce, hoisin, hoisin sauce, teriyaki, ponzu, sauce, marinade, maggi, plum sauce, browning",
  "hot-sauce":
    "hot sauce, hotsauce, sriracha, tabasco, tobasco, buffalo sauce, chili sauce, chilli sauce, sweet chili sauce, peri peri, tabasco sauce, tobasco sauce, red pepper sauce",
  ketchup: "ketchup, catsup, barbecue sauce, barbeque sauce, bbq sauce, cocktail sauce",
  mustard: "mustard, dijon, dijon mustard, yellow mustard, wholegrain mustard",
  mayonnaise:
    "mayonnaise, mayo, aioli, ranch, dressing, tartar sauce, caesar dressing, alfredo sauce, miracle whip, dip, bechamel, vinaigrette, mayo dressing, remoulade, hollandaise",
  "tomato-sauce":
    "tomato sauce, marinara, pasta sauce, pizza sauce, passata, salsa, enchilada sauce, pico de gallo, spaghetti sauce, sofrito, tomato puree, pico de gallo sauce, marinara sauce",
  pesto:
    "pesto, chimichurri, green salsa, salsa verde, green curry paste, chutney, relish, tapenade, chimichurri sauce, pesto sauce",
  "chili-paste":
    "chili paste, chilli paste, paste, gochujang, doubanjiang, harissa, miso, curry paste, red curry paste, sambal, shrimp paste, chili garlic sauce, chilli bean paste, chili crisp, prahok, black bean sauce",
  "peanut-butter":
    "peanut butter, almond butter, nut butter, tahini, hummus, nutella, cashew butter, hazelnut spread, cookie butter, sunflower butter, peanut sauce, palm butter, tahini paste, pistachio paste",
  honey: "honey, agave, nectar, marmalade, lemon curd",
  "maple-syrup":
    "maple syrup, syrup, golden syrup, molasses, treacle, corn syrup, caramel, caramel sauce, dulce de leche, simple syrup, chocolate sauce, stroop, gravy, sirop",
  jam: "jam, jelly, preserve, cranberry sauce, conserve, compote",
  // Cans, jars and drinks
  "canned-tomatoes":
    "canned tomato, tinned tomato, chopped tomato, diced tomato, crushed tomato, can of tomato, stewed tomato, rotel, fire roasted tomato, whole peeled tomato",
  "tomato-paste": "tomato paste, tomato concentrate",
  "coconut-milk":
    "coconut milk, coconut cream, condensed milk, evaporated milk, sweetened condensed milk, cream of coconut",
  "canned-beans":
    "canned bean, baked bean, refried bean, tinned bean, can of bean, canned vegetable, canned corn, can of chickpea, pumpkin puree, cream of mushroom soup, cream of chicken soup, canned soup, condensed soup",
  "canned-tuna": "tuna, canned tuna, canned salmon, caviar, roe, ackee",
  broth:
    "broth, stock, bouillon, stock cube, bouillon cube, bone broth, consomme, chicken bouillon powder, beef bouillon powder",
  "tomato-soup": "soup, tomato soup",
  pickles: "pickle, gherkin, cornichon, caper, pickled, dill pickle, pickled jalapeno, giardiniera",
  kimchi: "kimchi, sauerkraut, pickled onion, pickled ginger",
  water:
    "water, soda water, sparkling water, club soda, tonic water, seltzer, tonic, lemonade, soda, ginger ale, ginger beer",
  juice:
    "juice, orange juice, apple juice, pineapple juice, cordial, squash cordial, cola, tomato juice, smoothie",
  coffee: "coffee, espresso, cafe, cold brew, hot chocolate",
  tea: "tea, green tea, black tea, tea bag, chai",
  "red-wine": "red wine, wine, port, marsala, sangria",
  "white-wine":
    "white wine, sake, shaoxing, shaoxing wine, cooking wine, rice wine, sherry, champagne, prosecco, vermouth, soju, dry white wine",
  spirits:
    "rum, vodka, whiskey, whisky, bourbon, brandy, gin, tequila, liqueur, cognac, beer, stout, ale, lager, cider, triple sec, kahlua, amaretto, grand marnier, mezcal, cointreau, bitter liqueur",
  ice: "ice, ice cube, crushed ice",
};

/** Used when nothing in the name is known. It stands for "some of an ingredient". */
export const UNKNOWN_INGREDIENT = "measuring-cup";

/**
 * General words, which only count when nothing more exact is in the name. "Feta cheese"
 * is feta and "cashew nuts" are cashews, while "nuts" alone are still nuts.
 */
const WEAK = new Set(
  "leaf, herb, meat, vegetable, fruit, seafood, pickled, roll, roast, rib, fat, wrap, loaf, chip, salad, patty, bitter, dip, powder, cheese, nut, berry, pasta, bean, fish, grain, crumb, candy, liver, kidney, sprout, date, ramp, port, sole".split(
    ", "
  )
);

type Term = { words: string[]; icon: string; weak: boolean };

const clean = (text: string) =>
  text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\([^)]*\)/g, " ")
    .replace(/&/g, " and ")
    .replace(/[^a-z,;/]+/g, " ")
    .trim();

/** The forms a word may be listed under: as written, then as a singular. */
const forms = (word: string): string[] => [
  word,
  ...(word.length > 3 && word.endsWith("s") ? [word.slice(0, -1)] : []),
  ...(word.endsWith("es") ? [word.slice(0, -2)] : []),
  ...(word.endsWith("ies") ? [`${word.slice(0, -3)}y`] : []),
  ...(word.endsWith("ves") ? [`${word.slice(0, -3)}f`] : []),
];

/** Terms by their last word, so each word of a name only looks at a few. */
const TERMS = new Map<string, Term[]>();
for (const [icon, names] of Object.entries(NAMES)) {
  for (const name of names.split(", ")) {
    const words = name.split(" ");
    const last = words[words.length - 1];
    TERMS.set(last, [...(TERMS.get(last) ?? []), { words, icon, weak: WEAK.has(name) }]);
  }
}

function best(text: string): Term | undefined {
  const words = text.split(" ").filter(Boolean).map(forms);
  let found: { term: Term; score: number } | undefined;
  words.forEach((options, end) => {
    options.forEach((option, form) => {
      for (const term of TERMS.get(option) ?? []) {
        const from = end - term.words.length + 1;
        if (from < 0 || !term.words.every((word, i) => words[from + i].includes(word))) continue;
        // A strong match beats a weak one, then the later word, then the longer phrase,
        // then the word as it was written, so "peppers" is not the spice.
        const score =
          (term.weak ? 0 : 1e6) + end * 1e3 + term.words.length * 10 + (form === 0 ? 1 : 0);
        if (!found || score > found.score) found = { term, score };
      }
    });
  });
  return found?.term;
}

/** The parts of a name to look at, most telling first. */
function* readings(name: string) {
  const text = clean(name);
  // Phrases that contain "and" have to be seen before the name is split.
  if (text.includes("half and half")) yield "half and half";
  // What follows these words describes the ingredient or is something else.
  const pieces = text
    .split(/[,;/]| and | or | with | in | for | from | such as | to /)
    .map((piece) => piece.trim())
    .filter(Boolean);
  yield* pieces;
}

/** The id of the illustration closest to an ingredient, or null when no word is known. */
export function findIngredientIcon(name: string): string | null {
  let weak: string | null = null;
  for (const text of readings(name)) {
    const term = best(text);
    if (term && !term.weak) return term.icon;
    weak ??= term?.icon ?? null;
  }
  return weak;
}

/** The id of the illustration to show for an ingredient. There is always one. */
export const ingredientIcon = (name: string): string =>
  findIngredientIcon(name) ?? UNKNOWN_INGREDIENT;

export const ingredientIconIds = Object.keys(NAMES);
