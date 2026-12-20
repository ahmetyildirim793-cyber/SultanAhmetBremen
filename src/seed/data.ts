// Startdaten – übernommen von der bisherigen Website sultan-ahmet.de (Stand 12/2026),
// bereinigt (Tippfehler, doppelte Einträge, „*“-Kennzeichnung beim Kalbsdöner aufgelöst).

type P = { label?: string; price: number }
export type SeedItem = {
  name: string
  description?: string
  prices: P[]
  allergens?: string[]
  additives?: string[]
  badges?: string[]
  image?: string
  featured?: boolean
  choices?: string[]
  size?: string
}
export type SeedCategory = {
  name: string
  slug: string
  subtitle?: string
  note?: string
  menu: 'main' | 'breakfast'
  image?: string
  layout?: 'list' | 'compact' | 'table'
  items: SeedItem[]
}

const one = (price: number): P[] => [{ price }]
const kg = (small: number, large: number): P[] => [
  { label: 'klein', price: small },
  { label: 'groß', price: large },
]

// Kalbsdöner laut alter Karte: a,c,f,j,k
const DOENER = ['a', 'c', 'f', 'j', 'k']
const CHICKEN = ['f', 'j', 'k']
const SUCUK_ADD = ['4', '7', '9', '11']
const VEG = ['vegetarian']

export const categories: SeedCategory[] = [
  {
    name: 'Ekmek Döner',
    slug: 'ekmek-doener',
    subtitle: 'Im frisch gebackenen Fladenbrot',
    menu: 'main',
    image: 'doener-ekmek.jpg',
    items: [
      { name: 'Döner Ekmek', description: 'Knuspriges Fladenbrot gefüllt mit würzigem Dönerfleisch, frischem Salat und Soße nach Wahl', prices: kg(4, 6), allergens: DOENER, image: 'doener-ekmek.jpg', featured: true },
      { name: 'Hähnchen Ekmek', description: 'Knuspriges Fladenbrot gefüllt mit saftigem Hähnchenfleisch, Salat und Soße nach Wahl', prices: kg(4, 6), allergens: CHICKEN },
      { name: 'Veggie Ekmek', description: 'mit Weichkäse, Salat und Sauce', prices: one(4.5), allergens: ['a', 'f'], badges: VEG },
      { name: 'Falafel Ekmek', description: 'Knuspriges Fladenbrot gefüllt mit knusprigen Falafeln, frischem Salat und Soße nach Wahl', prices: one(4.5), allergens: ['a', 'c', 'f', 'l'], additives: ['11'], badges: VEG },
      { name: 'Sucuk Ekmek', description: 'Knuspriges Fladenbrot gefüllt mit gegrillter Knoblauchwurst, Salat und Soße nach Wahl', prices: one(6.5), allergens: ['a', 'f'], additives: SUCUK_ADD },
      { name: 'XXL Döner Ekmek', description: 'Die große Portion – mit Salat und Sauce', prices: one(8.5), allergens: DOENER, image: 'doener-orange.jpg' },
      { name: 'XXL Hähnchen Ekmek', description: 'Die große Portion – mit Salat und Sauce', prices: one(8.5), allergens: CHICKEN },
    ],
  },
  {
    name: 'Dürüm & Rollo',
    slug: 'duerum-rollo',
    subtitle: 'Im Yufkabrot gerollt',
    menu: 'main',
    image: 'lahmacun-duerum.jpg',
    items: [
      { name: 'Döner Dürüm', description: 'Gerolltes Fladenbrot mit würzigem Dönerfleisch, frischem Salat und Soße nach Wahl', prices: one(7.5), allergens: DOENER },
      { name: 'Hähnchen Dürüm', description: 'Gerolltes Fladenbrot mit saftigem Hähnchenfleisch, frischem Salat und Soße nach Wahl', prices: one(7.5), allergens: ['a', ...CHICKEN] },
      { name: 'Döner Rollo', description: 'Überbackene Teigrolle gefüllt mit würzigem Dönerfleisch, frischem Salat, Käse und Soße', prices: one(8.5), allergens: DOENER, additives: ['1', '7'] },
      { name: 'Hähnchen Rollo', description: 'Überbackene Teigrolle gefüllt mit saftigem Hähnchenfleisch, frischem Salat, Käse und Soße', prices: one(8.5), allergens: ['a', ...CHICKEN], additives: ['1', '7'] },
      { name: 'Veggie Rollo', description: 'mit Goudakäse, Weichkäse, Salat und Sauce', prices: one(8.5), allergens: ['a', 'f'], additives: ['1', '7'], badges: VEG },
      { name: 'Falafel Rollo', description: 'Überbackene Teigrolle gefüllt mit knusprigen Falafeln, frischem Salat, Käse und Soße', prices: one(8.5), allergens: ['a', 'c', 'f', 'l'], additives: ['11'], badges: VEG },
      { name: 'Thunfisch Rollo', description: 'Überbackene Teigrolle gefüllt mit Thunfisch, Zwiebeln, frischem Salat, Käse und Soße', prices: one(8.5), allergens: ['a', 'f'], additives: ['1', '7'] },
      { name: 'Sucuk Rollo', description: 'Überbackene Teigrolle gefüllt mit würziger Knoblauchwurst, Salat, Käse und Soße', prices: one(9), allergens: ['a', 'f'], additives: ['1', ...SUCUK_ADD] },
    ],
  },
  {
    name: 'Röllchen',
    slug: 'roellchen',
    subtitle: 'Im Tortillabrot mit Goudakäse',
    menu: 'main',
    items: [
      { name: 'Döner Röllchen', description: 'mit Goudakäse, Salat und Sauce', prices: one(6), allergens: DOENER, additives: ['1', '7'] },
      { name: 'Hähnchen Röllchen', description: 'mit Goudakäse, Salat und Sauce', prices: one(6), allergens: ['a', ...CHICKEN], additives: ['1', '7'] },
      { name: 'Veggie Röllchen', description: 'mit Goudakäse, Weichkäse, Salat und Sauce', prices: one(6), allergens: ['a', 'f'], additives: ['1', '7'], badges: VEG },
      { name: 'Falafel Röllchen', description: 'mit Goudakäse, Salat und Sauce', prices: one(6), allergens: ['a', 'c', 'f', 'l'], additives: ['11'], badges: VEG },
      { name: 'Sucuk Röllchen', description: 'mit Goudakäse, Salat und Sauce', prices: one(6), allergens: ['a', 'f'], additives: ['1', ...SUCUK_ADD] },
    ],
  },
  {
    name: 'Sultan Ahmet Specials',
    slug: 'specials',
    subtitle: 'Tellergerichte',
    menu: 'main',
    image: 'haehnchen-teller.jpg',
    items: [
      { name: 'Iskender', description: 'Döner auf gerösteten Brotwürfeln mit hausgemachter Joghurt- und heißer Tomatensauce, übergossen mit aufgeschäumter Butter', prices: one(13), allergens: DOENER, badges: ['homemade'], featured: true },
      { name: 'Döner Teller', description: 'mit Pommes oder Reis, Salat und Sauce', prices: one(10), allergens: DOENER },
      { name: 'Hähnchen Teller', description: 'mit Pommes oder Reis, Salat und Sauce', prices: one(10), allergens: CHICKEN, image: 'haehnchen-teller.jpg', featured: true },
      { name: 'Köfte Teller', description: 'Hausgemachte Köfte mit Pommes oder Reis, Salat und Sauce', prices: one(12), allergens: ['a', 'f'], badges: ['homemade'], image: 'koefte-teller.jpg', featured: true },
      { name: 'Sucuk Teller', description: 'mit Pommes oder Reis, Salat und Sauce', prices: one(12), additives: SUCUK_ADD },
      { name: 'Falafel Teller', description: 'mit Pommes oder Reis, Salat und Sauce', prices: one(10), allergens: ['a', 'c', 'f', 'l'], additives: ['11'], badges: VEG },
      { name: 'Röllchen Spezial', description: 'Hähnchendöner mit Käse im Tortillateig umwickelt, dazu Pommes, Salat und Sauce', prices: one(12), allergens: CHICKEN },
    ],
  },
  {
    name: 'Lahmacun',
    slug: 'lahmacun',
    subtitle: 'Türkische Pizza',
    menu: 'main',
    items: [
      { name: 'Lahmacun', description: 'Knuspriger Teigfladen mit würzigem Hackfleischbelag, frischem Salat und Soße', prices: one(4.5), allergens: ['a', 'f'], image: 'lahmacun-duerum.jpg', featured: true },
      { name: 'Lahmacun mit Döner', description: 'Knuspriger Teigfladen mit würzigem Hackfleischbelag, Dönerfleisch, frischem Salat und Soße', prices: one(7), allergens: DOENER },
      { name: 'Lahmacun mit Hähnchen', description: 'Knuspriger Teigfladen mit würzigem Hackfleischbelag, Hähnchenfleisch, frischem Salat und Soße', prices: one(7), allergens: ['a', ...CHICKEN] },
      { name: 'Lahmacun mit Falafel', description: 'mit Falafel, Salat und Sauce', prices: one(7), allergens: ['a', 'c', 'f', 'l'], additives: ['11'] },
      { name: 'Lahmacun mit Sucuk', description: 'Knuspriger Teigfladen mit würzigem Hackfleischbelag, gegrillter Knoblauchwurst, Salat und Soße', prices: one(7.5), allergens: ['a', 'f'], additives: SUCUK_ADD },
    ],
  },
  {
    name: 'Köfte & Burger',
    slug: 'koefte-burger',
    subtitle: 'Hausgemacht',
    menu: 'main',
    image: 'burger-menue.jpg',
    items: [
      { name: 'Köfte Ekmek', description: 'Knuspriges Fladenbrot gefüllt mit würzigen Köfte-Frikadellen, frischem Salat und Soße nach Wahl', prices: one(6.5), allergens: ['a', 'f'], badges: ['homemade'] },
      { name: 'Hamburger', description: 'mit Salat, Tomaten, Zwiebeln, Gewürzgurken und Sauce', prices: one(5), allergens: ['a', 'f'], badges: ['homemade'] },
      { name: 'Cheeseburger', description: 'mit Salat, Tomaten, Zwiebeln, Gewürzgurken, Gouda und Sauce', prices: one(5.5), allergens: ['a', 'f'], additives: ['1', '7'], badges: ['homemade'], image: 'burger-menue.jpg' },
      { name: 'Chilli Cheeseburger', description: 'mit Salat, Tomaten, Zwiebeln, Jalapeños, Cheddar und Sauce', prices: one(6), allergens: ['a', 'f'], badges: ['homemade', 'spicy'] },
      { name: 'Chicken Burger', description: 'mit Salat, Tomaten, Zwiebeln und Sauce', prices: one(5), allergens: ['f'], badges: ['homemade'] },
      { name: 'Currywurst', description: 'mit Brot und Sauce', prices: one(3), additives: ['1', '4', '9'], image: 'currywurst.jpg' },
      { name: 'Hotdog', description: 'mit Sauce, Röstzwiebeln und Gewürzgurken', prices: one(3), additives: ['1', '4', '9'], image: 'hotdog.jpg' },
    ],
  },
  {
    name: 'Foodbox',
    slug: 'foodbox',
    subtitle: 'Bigbox inklusive Salat',
    menu: 'main',
    image: 'doener-klassik.jpg',
    items: [
      { name: 'Döner-Box', description: 'mit Pommes oder Reis und Sauce', prices: kg(4.5, 6), allergens: DOENER },
      { name: 'Hähnchen-Box', description: 'mit Pommes oder Reis und Sauce', prices: kg(4.5, 6), allergens: CHICKEN },
      { name: 'Veggie-Box', description: 'mit Pommes oder Reis, Salat und Sauce', prices: one(6), allergens: ['f'], badges: VEG },
      { name: 'Falafel-Box', description: 'mit Pommes oder Reis und Sauce', prices: one(6), allergens: ['a', 'c', 'l'], additives: ['11'], badges: VEG },
      { name: 'Sucuk-Box', description: 'mit Pommes oder Reis und Sauce', prices: one(6.5), additives: SUCUK_ADD },
    ],
  },
  {
    name: 'Pizza Italia',
    slug: 'pizza',
    subtitle: '28 cm',
    note: 'Alle Pizzen mit Goudakäse, Tomatensauce und Zwiebeln',
    menu: 'main',
    image: 'pizza.jpg',
    items: [
      { name: 'Margherita', description: 'mit Tomatensauce und Käse', prices: one(9), allergens: ['a', 'f'], additives: ['1', '7'], badges: VEG, image: 'pizza.jpg' },
      { name: 'Döner Pizza', description: 'mit Tomatensauce, Käse und würzigem Dönerfleisch', prices: one(10), allergens: DOENER, additives: ['1', '7'] },
      { name: 'Hähnchen Pizza', description: 'mit Tomatensauce, Käse und saftigem Hähnchenfleisch', prices: one(10), allergens: ['a', ...CHICKEN], additives: ['1', '7'] },
      { name: 'Sucuk Pizza', description: 'mit Tomatensauce, Käse und würziger Knoblauchwurst', prices: one(10), allergens: ['a', 'f'], additives: ['1', ...SUCUK_ADD] },
      { name: 'Salami Pizza', description: 'mit Tomatensauce, Käse und würziger Salami', prices: one(10), allergens: ['a', 'f'], additives: ['1', '4', '7'] },
      { name: 'Thunfisch Pizza', description: 'mit Tomatensauce, Käse, Thunfisch und Zwiebeln', prices: one(10), allergens: ['a', 'f'] },
      { name: 'Champignons Pizza', description: 'mit Tomatensauce, Käse und frischen Champignons', prices: one(10), allergens: ['a', 'f'], badges: VEG },
    ],
  },
  {
    name: 'Salate',
    slug: 'salate',
    subtitle: 'Mit Dressing nach Wahl',
    menu: 'main',
    image: 'salat.jpg',
    items: [
      { name: 'Krautsalat', prices: one(4), badges: VEG },
      { name: 'Mischmasch Salat', description: 'Eisbergsalat, Krautsalat, Bauernsalat, Zwiebeln, Weichkäse und Mais', prices: one(5), allergens: ['f'], badges: VEG, image: 'salat.jpg' },
      { name: 'Döner-Salat', description: 'Eisbergsalat, Krautsalat, Bauernsalat, Zwiebeln, Weichkäse und Dönerfleisch', prices: one(5.5), allergens: DOENER },
      { name: 'Hähnchen-Salat', description: 'Eisbergsalat, Krautsalat, Bauernsalat, Zwiebeln, Weichkäse und Hähnchenfleisch', prices: one(5.5), allergens: CHICKEN },
      { name: 'Thunfisch-Salat', description: 'Eisbergsalat, Krautsalat, Bauernsalat, Zwiebeln, Weichkäse und Thunfisch', prices: one(5.5), allergens: ['f'] },
    ],
  },
  {
    name: 'Fingerfood',
    slug: 'fingerfood',
    menu: 'main',
    items: [
      { name: 'Nuggets (6 Stück)', description: 'mit einer Sauce nach Wahl', prices: one(3.5), allergens: ['a', 'c', 'f'], additives: ['7'] },
      { name: 'Nuggets (9 Stück)', description: 'mit einer Sauce nach Wahl', prices: one(5), allergens: ['a', 'c', 'f'], additives: ['7'] },
      { name: 'Pommes', description: 'mit Ketchup und Mayonnaise', prices: kg(3, 4.5), badges: VEG },
      { name: 'Steakhouse Frites', description: 'mit Ketchup und Mayonnaise', prices: kg(3, 4.5), badges: VEG },
    ],
  },
  {
    name: 'Menüs',
    slug: 'menues',
    subtitle: 'Jeweils mit Pommes und Getränk (0,33 l)',
    menu: 'main',
    items: [
      { name: 'Döner Menü', description: 'Döner mit einer Fleischsorte nach Wahl, Pommes frites und 1 alkoholfreies Getränk (0,33 l) nach Wahl', prices: one(10.4), allergens: DOENER },
      { name: 'Sucuk Menü', description: 'Sucuk Ekmek, Pommes frites und 1 alkoholfreies Getränk (0,33 l) nach Wahl', prices: one(10.9), allergens: ['a', 'f'], additives: SUCUK_ADD },
      { name: 'Lahmacun Menü', description: 'Lahmacun mit einer Fleischsorte nach Wahl, Pommes frites und 1 alkoholfreies Getränk (0,33 l) nach Wahl', prices: one(10.4), allergens: ['a', 'f'] },
      { name: 'Röllchen Menü', description: 'Röllchen + Pommes + Getränk · Kalbs- oder Hähnchendöner', prices: one(10.4), allergens: DOENER, additives: ['1', '7'] },
      { name: 'Chicken Burger Menü', description: 'Chicken Burger + Steakhouse Frites + Getränk', prices: one(9.4), allergens: ['f'] },
      { name: 'Hamburger Menü', description: 'Hamburger + Steakhouse Frites + Getränk', prices: one(9.4), allergens: ['a', 'f'] },
      { name: 'Cheeseburger Menü', description: 'Cheeseburger + Steakhouse Frites + Getränk', prices: one(9.9), allergens: ['a', 'f'], additives: ['1', '7'] },
      { name: 'Chilli Cheeseburger Menü', description: 'Chilli Cheeseburger + Steakhouse Frites + Getränk', prices: one(10.4), allergens: ['a', 'f'], badges: ['spicy'] },
    ],
  },
  {
    name: 'Extras & Saucen',
    slug: 'extras',
    menu: 'main',
    layout: 'compact',
    items: [
      { name: 'Weichkäse', prices: one(1), allergens: ['f'] },
      { name: 'Ei', prices: one(1), allergens: ['c'] },
      { name: 'Pastırma', prices: one(1), additives: ['1', '4', '9'] },
      { name: 'Champignons', prices: one(1), additives: ['1', '4', '9'] },
      { name: 'Jalapeños', prices: one(1), additives: ['1'], badges: ['spicy'] },
      { name: 'Extra Dönerfleisch', prices: one(1.5) },
      { name: 'Extra Patty (110 g)', prices: one(2) },
      { name: 'Sucuk', prices: one(2), additives: SUCUK_ADD },
      { name: 'Tzatziki', description: 'Cremige Joghurtcreme mit frischen Gurken und Knoblauch', prices: one(1), allergens: ['f'] },
      { name: 'Cocktailsauce', description: 'Cremige Cocktailsauce', prices: one(1), allergens: ['c', 'f'], additives: ['7', '8', '11'] },
      { name: 'Currysauce', description: 'Fruchtig-würzige Currysauce', prices: one(1), allergens: ['c'], additives: ['7', '8', '11'] },
      { name: 'Scharfe Paste (Acı Ezme)', prices: one(2), badges: ['spicy'] },
      { name: 'Ketchup', prices: one(0.5) },
      { name: 'Mayonnaise', prices: one(0.5) },
    ],
  },
  {
    name: 'Getränke',
    slug: 'getraenke',
    subtitle: 'Inkl. 0,25 € Pfand',
    menu: 'main',
    layout: 'table',
    items: [
      {
        name: 'Softdrinks',
        prices: [{ label: '0,33 l', price: 2 }, { label: '0,5 l', price: 2.5 }, { label: '1,0 l', price: 2.9 }],
        choices: ['Coca-Cola', 'Coca-Cola Zero', 'Fanta Orange', 'Fanta Exotic', 'Sprite', 'Uludağ Gazoz'],
      },
      { name: 'Ayran', size: '0,25 l', prices: one(1.5), allergens: ['f'] },
      { name: 'Mineralwasser', description: 'Vilsa', size: '0,5 l', prices: one(2) },
      { name: 'Apfelschorle', description: 'Vilsa', size: '0,5 l', prices: one(2) },
      { name: 'Ice Tea', size: '0,5 l', prices: one(2) },
      { name: 'Capri-Sun', size: '0,2 l', prices: one(0.7), choices: ['Orange', 'Kirsche'] },
    ],
  },

  // ---------------- Frühstückskarte („Köşk“, Stand: Karte 12/2026) ----------------
  {
    name: 'Kahvaltı',
    slug: 'kahvalti',
    subtitle: 'Türkisches Frühstück – serviert mit Pide (türkisches Fladenbrot)',
    note: 'Inklusive Çay (Türkischer Schwarztee) 0,2 l oder Filterkaffee 0,2 l',
    menu: 'breakfast',
    image: 'fruehstueck.jpg',
    items: [
      {
        name: 'Frühstück Vegetarisch',
        description:
          'Aufstrich: Butter, Schokolade, Marmelade, Honig, Streichkäse · Aufschnitt: Gouda, Weichkäse, Gurken, Tomaten, schwarze & grüne Oliven',
        prices: one(5),
        allergens: ['a', 'f'],
        badges: VEG,
      },
      {
        name: 'Frühstück Classic',
        description:
          'Aufstrich: Butter, Schokolade, Marmelade, Honig, Streichkäse · Aufschnitt: Gouda, Weichkäse, Gurken, Tomaten, schwarze & grüne Oliven, Sucuk (Rind), Salami (Geflügel), Pastırma (Rind)',
        prices: one(6),
        allergens: ['a', 'f'],
        image: 'fruehstueck.jpg',
      },
    ],
  },
  {
    name: 'Eier zum Frühstück',
    slug: 'eierspeisen',
    menu: 'breakfast',
    items: [
      { name: 'Rührei', description: 'Zwei Eier, Butter, Salz & Pfeffer', prices: one(3.5), allergens: ['c', 'f'], badges: VEG },
      { name: 'Sucuk Ei', description: 'Zwei Eier mit Sucuk, Butter, Salz & Pfeffer', prices: one(4.5), allergens: ['c', 'f'], additives: SUCUK_ADD },
      {
        name: 'Menemen',
        description: 'Zwei Eier mit Peperoni (nicht scharf) und Tomaten, Butter, Sucuk, Salz & Pfeffer',
        prices: one(5.5),
        allergens: ['c', 'f'],
        additives: SUCUK_ADD,
      },
    ],
  },
  {
    name: 'Tost',
    slug: 'tostlar',
    subtitle: 'Sandwiches – türkisches Brot, beschmiert mit Butter',
    menu: 'breakfast',
    items: [
      { name: 'Peynirli Tost', description: 'Türkisches Brot gefüllt mit geriebenem Käse, beschmiert mit Butter', prices: one(2.5), allergens: ['a', 'f'], badges: VEG },
      { name: 'Sucuklu Tost', description: 'Türkisches Brot gefüllt mit geriebenem Käse und gebratenem Sucuk, beschmiert mit Butter', prices: one(4), allergens: ['a', 'f'], additives: SUCUK_ADD },
      { name: 'Pastırma Tost', description: 'Türkisches Brot gefüllt mit geriebenem Käse und gebratenem Pastırma (Schinken), beschmiert mit Butter', prices: one(4), allergens: ['a', 'f'] },
      {
        name: 'Ayvalık Tost',
        description: 'Türkisches Brot gefüllt mit geriebenem Käse, gebratenem Sucuk, Salami, Zwiebeln, Eisbergsalat, Ketchup & Mayonnaise, beschmiert mit Butter',
        prices: one(5),
        allergens: ['a', 'c', 'f'],
        additives: SUCUK_ADD,
      },
    ],
  },
  {
    name: 'Menüs',
    slug: 'fruehstuecks-menues',
    subtitle: 'Tost mit Çay (Türkischer Schwarztee) 0,2 l oder Filterkaffee 0,2 l',
    note: 'Dazu Weichkäse, Oliven, Tomaten und Gurken',
    menu: 'breakfast',
    items: [
      { name: 'Peynirli Tost Menü', description: 'Peynirli Tost, Çay oder Filterkaffee, Weichkäse, Oliven, Tomaten, Gurken', prices: one(7.5), allergens: ['a', 'f'], badges: VEG },
      { name: 'Sucuklu Tost Menü', description: 'Sucuklu Tost, Çay oder Filterkaffee, Weichkäse, Oliven, Tomaten, Gurken', prices: one(9), allergens: ['a', 'f'], additives: SUCUK_ADD },
      { name: 'Ayvalık Tost Menü', description: 'Ayvalık Tost, Çay oder Filterkaffee, Weichkäse, Oliven, Tomaten, Gurken', prices: one(9.9), allergens: ['a', 'c', 'f'], additives: SUCUK_ADD },
    ],
  },
  {
    name: 'Heiße Getränke',
    slug: 'heisse-getraenke',
    subtitle: 'Çay, Türk Kahvesi & Kahve – auch to go',
    menu: 'breakfast',
    layout: 'compact',
    image: 'kaffee.jpg',
    items: [
      { name: 'Çay (Türkischer Schwarztee)', prices: kg(1, 1.5) },
      { name: 'Teebeutel', description: 'verschiedene Sorten', prices: one(1.5) },
      { name: 'Türk Kahvesi', description: 'Türkischer Mokka', prices: [{ price: 2 }, { label: 'to go', price: 1.5 }], additives: ['6'] },
      { name: 'Türk Kahvesi (Kumda)', description: 'Traditionell im heißen Sand zubereitet', prices: one(2.5), additives: ['6'], image: 'mokka.jpg', featured: true },
      { name: 'Espresso', prices: [{ price: 1.5 }, { label: 'to go', price: 1 }], additives: ['6'] },
      { name: 'Filterkaffee', prices: [{ price: 1.5 }, { label: 'to go', price: 1 }], additives: ['6'] },
      { name: 'Milchkaffee', prices: one(1.9), allergens: ['f'], additives: ['6'] },
      { name: 'Café Crème', prices: one(1.7), additives: ['6'] },
      { name: 'Cappuccino', prices: one(1.9), allergens: ['f'], additives: ['6'], image: 'kaffee.jpg' },
      { name: 'Latte Macchiato', prices: one(2.3), allergens: ['f'], additives: ['6'] },
      { name: 'Heiße Schokolade', prices: [{ price: 2 }, { label: 'mit Sahne', price: 2.3 }], allergens: ['f'] },
    ],
  },
]

export const aboutText = `Ahmet Kendir, geboren 1964 in Giresun, kam in den 80er-Jahren als Gastarbeiter nach Deutschland und baute in Bremen-Tenever seine ersten Gastronomiebetriebe auf. Nach vielen Jahren Erfahrung gründete er 2004 „Sultan Ahmet“ – heute führt seine Familie das Geschäft mit derselben Leidenschaft weiter.

Uns findest du direkt am Schweizer Eck, neben der Haltestelle der Linie 1 und der Buslinien 25 und 37. Ob an einem unserer 30 Sitzplätze im orientalisch eingerichteten Gastraum oder zum Mitnehmen: Döner, Köfte und Burger machen wir mit frischen Zutaten und viel Liebe – vieles davon hausgemacht.`

export const features = [
  { icon: 'halal', title: '100 % Helal', text: 'Wir garantieren mit unserem Namen, dass alle Produkte helal sind.' },
  { icon: 'breakfast', title: 'Frühstück ab 8:30', text: 'Türkisches Frühstück, Toasts, hausgemachte Suppen und frischer Çay.' },
  { icon: 'seats', title: '30 Sitzplätze', text: 'Gemütlich essen im Gastraum mit orientalischem Flair – oder alles zum Mitnehmen.' },
  { icon: 'wifi', title: 'Kostenloses WLAN', text: 'Kurz die Mails checken, während der Döner gebaut wird.' },
  { icon: 'price', title: 'Faire Preise', text: 'Frische Zutaten und große Portionen zu ehrlichen Preisen.' },
  { icon: 'tram', title: 'Direkt an der Haltestelle', text: 'Schweizer Eck – Straßenbahn 1, Bus 25 und 37.' },
]
