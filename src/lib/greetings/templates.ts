export const TEMPLATE_CATEGORIES = [
  "All",
  "Luxury",
  "Galaxy",
  "Fireworks",
  "Modern",
  "Romantic",
  "Traditional",
  "Artistic",
  "Special",
] as const;

export type TemplateCategory = (typeof TEMPLATE_CATEGORIES)[number];
export type CardAspect = "portrait" | "landscape" | "square" | "story";
export type CardOrnament =
  | "stars"
  | "fireworks"
  | "petals"
  | "confetti"
  | "mandala"
  | "snow"
  | "orbit"
  | "lights"
  | "lines"
  | "city"
  | "ribbon"
  | "geometry"
  | "watercolor"
  | "heart"
  | "lantern"
  | "aurora"
  | "mountain"
  | "horizon";
export type CardComposition =
  | "classic"
  | "split"
  | "seal"
  | "editorial"
  | "ribbon"
  | "side-rail"
  | "portrait"
  | "stacked"
  | "asymmetric"
  | "horizon";

export type CardTemplate = {
  id: string;
  name: string;
  category: Exclude<TemplateCategory, "All">;
  descriptor: string;
  background: string;
  accent: string;
  text: string;
  frame: string;
  ornament: CardOrnament;
  composition: CardComposition;
};

type TemplateSeed = {
  id: string;
  name: string;
  category: CardTemplate["category"];
  descriptor: string;
  colors: [string, string, string];
  ornament: CardOrnament;
};

const SEEDS: TemplateSeed[] = [
  { id: "royal", name: "Royal Gold & Black", category: "Luxury", descriptor: "A gilded midnight keepsake", colors: ["#f6d991", "#57401d", "#07070b"], ornament: "lines" },
  { id: "black-gold", name: "Black & Gold", category: "Luxury", descriptor: "A bold, polished celebration", colors: ["#ffd166", "#272015", "#080808"], ornament: "fireworks" },
  { id: "rose", name: "Rose Gold Luxury", category: "Luxury", descriptor: "Warm blush, softly illuminated", colors: ["#ffd0bd", "#874e57", "#170d16"], ornament: "lights" },
  { id: "diamond-silver", name: "Diamond Silver", category: "Luxury", descriptor: "Cool silver with a crystal finish", colors: ["#e6f4ff", "#597287", "#101827"], ornament: "snow" },
  { id: "marble", name: "Luxury Marble", category: "Luxury", descriptor: "Veined stone and quiet gold", colors: ["#e4c992", "#46534d", "#101414"], ornament: "geometry" },
  { id: "golden-celebration", name: "Golden Celebration", category: "Luxury", descriptor: "A radiant toast to the year ahead", colors: ["#ffe3a0", "#a86e26", "#24140a"], ornament: "confetti" },

  { id: "galaxy", name: "Purple Galaxy", category: "Galaxy", descriptor: "A violet sky full of possibility", colors: ["#e5c4ff", "#8b5cf6", "#10091f"], ornament: "stars" },
  { id: "cosmic", name: "Cosmic Universe", category: "Galaxy", descriptor: "Orbit into a year without limits", colors: ["#f4cba3", "#5368c9", "#080817"], ornament: "orbit" },
  { id: "nebula-dreams", name: "Nebula Dreams", category: "Galaxy", descriptor: "Color drifting through deep space", colors: ["#ff9fcf", "#684bdd", "#130a2a"], ornament: "watercolor" },
  { id: "starry-night", name: "Starry Night", category: "Galaxy", descriptor: "A quiet wish beneath a thousand stars", colors: ["#bfe4ff", "#3f6eaa", "#071426"], ornament: "stars" },
  { id: "space-journey", name: "Space Journey", category: "Galaxy", descriptor: "A new orbit, a new destination", colors: ["#ffcd9a", "#347e9c", "#081626"], ornament: "orbit" },
  { id: "aurora-lights", name: "Aurora Lights", category: "Galaxy", descriptor: "Northern lights for a fresh beginning", colors: ["#b5ffe4", "#4386b5", "#071c2a"], ornament: "aurora" },

  { id: "fireworks", name: "Midnight Fireworks", category: "Fireworks", descriptor: "A midnight sky at its brightest", colors: ["#ffd166", "#31599b", "#050611"], ornament: "fireworks" },
  { id: "golden-fireworks", name: "Golden Fireworks", category: "Fireworks", descriptor: "Golden sparks above the city", colors: ["#ffe18a", "#9d6429", "#100b0b"], ornament: "fireworks" },
  { id: "city-celebration", name: "City Celebration", category: "Fireworks", descriptor: "A skyline alive with celebration", colors: ["#8ee8ff", "#375eb2", "#080e24"], ornament: "city" },
  { id: "color-explosion", name: "Color Explosion", category: "Fireworks", descriptor: "A sky bursting with joyful color", colors: ["#ffe591", "#dc4886", "#28114d"], ornament: "confetti" },
  { id: "sky-of-dreams", name: "Sky of Dreams", category: "Fireworks", descriptor: "Send your brightest wishes skyward", colors: ["#c2bbff", "#7352a9", "#11122b"], ornament: "fireworks" },

  { id: "minimal", name: "Minimal White & Gold", category: "Modern", descriptor: "Quiet beauty, a golden beginning", colors: ["#9b712c", "#f8f0db", "#fffdf6"], ornament: "lines" },
  { id: "modern-gradient", name: "Modern Gradient", category: "Modern", descriptor: "A clean gradient and a clear horizon", colors: ["#b4e8ff", "#5469dc", "#111b3b"], ornament: "geometry" },
  { id: "neon", name: "Neon Future", category: "Modern", descriptor: "A bright signal from the future", colors: ["#75f3ff", "#814cff", "#070b1e"], ornament: "lines" },
  { id: "futuristic-2027", name: "Futuristic 2027", category: "Modern", descriptor: "Tomorrow begins in luminous blue", colors: ["#8be9ff", "#2777ad", "#071722"], ornament: "geometry" },
  { id: "geometric-celebration", name: "Geometric Celebration", category: "Modern", descriptor: "Precise shapes, joyful new energy", colors: ["#ffcf70", "#bd4777", "#20132b"], ornament: "geometry" },

  { id: "floral", name: "Romantic Floral", category: "Romantic", descriptor: "A garden in the first light of January", colors: ["#f7bfd0", "#87495d", "#29121e"], ornament: "petals" },
  { id: "rose-garden", name: "Rose Garden", category: "Romantic", descriptor: "Soft roses and heartfelt wishes", colors: ["#ffccdc", "#9f3f66", "#321226"], ornament: "petals" },
  { id: "pink-dreams", name: "Pink Dreams", category: "Romantic", descriptor: "A gentle blush for someone special", colors: ["#ffd3ec", "#b562a3", "#32183b"], ornament: "watercolor" },
  { id: "heart-celebration", name: "Heart Celebration", category: "Romantic", descriptor: "A little more love in the year ahead", colors: ["#ffc5d4", "#c23c67", "#351020"], ornament: "heart" },

  { id: "indian", name: "Indian Traditional", category: "Traditional", descriptor: "A new beginning wrapped in tradition", colors: ["#ffda79", "#8d271e", "#250e18"], ornament: "mandala" },
  { id: "golden-mandala", name: "Golden Mandala", category: "Traditional", descriptor: "Intricate gold for a meaningful year", colors: ["#ffe194", "#a84d21", "#301312"], ornament: "mandala" },
  { id: "festive-lights", name: "Festive Lights", category: "Traditional", descriptor: "Warm lamps welcoming new beginnings", colors: ["#ffcf76", "#bb582a", "#351513"], ornament: "lantern" },
  { id: "elegant-cultural", name: "Elegant Cultural Design", category: "Traditional", descriptor: "A refined celebration of heritage", colors: ["#f7d889", "#73523d", "#241820"], ornament: "mandala" },

  { id: "watercolor", name: "Watercolor", category: "Artistic", descriptor: "Soft pigment, heartfelt words", colors: ["#ffd6a8", "#6488aa", "#1a2737"], ornament: "watercolor" },
  { id: "abstract-art", name: "Abstract Art", category: "Artistic", descriptor: "An expressive canvas for new hopes", colors: ["#ffb35c", "#a7438b", "#211536"], ornament: "geometry" },
  { id: "vintage-poster", name: "Vintage Poster", category: "Artistic", descriptor: "A timeless print for a fresh year", colors: ["#e9c590", "#8c573f", "#2c1c19"], ornament: "ribbon" },
  { id: "artistic-typography", name: "Artistic Typography", category: "Artistic", descriptor: "Words take center stage", colors: ["#dfc5ff", "#61518d", "#171326"], ornament: "lines" },
  { id: "handcrafted", name: "Handcrafted Style", category: "Artistic", descriptor: "A warm card with a handmade feel", colors: ["#f6ce9c", "#8f7357", "#2b211b"], ornament: "watercolor" },

  { id: "friends-forever", name: "Friends Forever", category: "Special", descriptor: "For every laugh we bring into 2027", colors: ["#a6f1dc", "#477c95", "#0c202e"], ornament: "confetti" },
  { id: "family-wishes", name: "Family Wishes", category: "Special", descriptor: "Home is the brightest place to begin", colors: ["#ffd9a1", "#9b5b39", "#291718"], ornament: "lights" },
  { id: "professional-wishes", name: "Professional Wishes", category: "Special", descriptor: "A polished note for new opportunities", colors: ["#c4e5ff", "#45688e", "#101d31"], ornament: "lines" },
  { id: "business-greetings", name: "Business Greetings", category: "Special", descriptor: "A confident start to shared success", colors: ["#f4d184", "#526074", "#151a25"], ornament: "geometry" },
  { id: "inspirational-wishes", name: "Inspirational Wishes", category: "Special", descriptor: "Let the year ahead meet your courage", colors: ["#ffe2a3", "#a85842", "#2b1721"], ornament: "mountain" },

  { id: "night-sky-wishes", name: "Night Sky Wishes", category: "Galaxy", descriptor: "A wish written in a quiet sky", colors: ["#d9d4ff", "#536aa6", "#0c1027"], ornament: "stars" },
  { id: "blue-horizon", name: "Blue Horizon", category: "Modern", descriptor: "A clear horizon and room to grow", colors: ["#b2edff", "#3c83ae", "#0a2035"], ornament: "horizon" },
  { id: "champagne-toast", name: "Champagne Toast", category: "Luxury", descriptor: "Raise a glass to what comes next", colors: ["#ffe3a0", "#8d6535", "#1c120d"], ornament: "lights" },
  { id: "golden-hour", name: "Golden Hour", category: "Artistic", descriptor: "The last warm light of one year", colors: ["#ffe2a0", "#cb693c", "#351728"], ornament: "watercolor" },
  { id: "winter-sparkle", name: "Winter Sparkle", category: "Modern", descriptor: "A crisp, silver-bright beginning", colors: ["#e3f4ff", "#718da8", "#18253b"], ornament: "snow" },
  { id: "first-sunrise", name: "The First Sunrise", category: "Special", descriptor: "Meet the first light with hope", colors: ["#ffe5a0", "#df8152", "#45203c"], ornament: "horizon" },
  { id: "velvet-night", name: "Velvet Night", category: "Luxury", descriptor: "Deep color and a quiet gold finish", colors: ["#f2d69b", "#704d72", "#17101f"], ornament: "ribbon" },
  { id: "confetti-dream", name: "Confetti Dream", category: "Fireworks", descriptor: "A playful shower of little bright things", colors: ["#ffdb7b", "#bd458a", "#241542"], ornament: "confetti" },
  { id: "new-year-letter", name: "New Year Letter", category: "Special", descriptor: "A personal note for the year ahead", colors: ["#eddbbd", "#7c715d", "#29251e"], ornament: "lines" },
  { id: "hope-and-light", name: "Hope & Light", category: "Special", descriptor: "A small light can start a bright year", colors: ["#fff0b8", "#59a99d", "#102d38"], ornament: "lantern" },
];

const COMPOSITIONS: CardComposition[] = [
  "classic",
  "split",
  "seal",
  "editorial",
  "ribbon",
  "side-rail",
  "portrait",
  "stacked",
  "asymmetric",
  "horizon",
];

export const GREETING_TEMPLATES: CardTemplate[] = SEEDS.map((seed, index) => {
  const [accent, middle, base] = seed.colors;
  const angle = 128 + (index * 23) % 180;
  const side = index % 2 === 0 ? "18% 18%" : "82% 22%";
  return {
    id: seed.id,
    name: seed.name,
    category: seed.category,
    descriptor: seed.descriptor,
    background: `radial-gradient(ellipse at ${side}, ${accent}55 0%, transparent 38%), radial-gradient(ellipse at 82% 86%, ${middle}aa 0%, transparent 48%), linear-gradient(${angle}deg, ${base} 0%, ${middle} 58%, ${base} 100%)`,
    accent,
    text: seed.colors[0] === "#9b712c" ? "#302718" : "#fff8ef",
    frame: `${accent}99`,
    ornament: seed.ornament,
    composition: COMPOSITIONS[index % COMPOSITIONS.length],
  };
});

export const GREETING_TEMPLATE_BY_ID = new Map(
  GREETING_TEMPLATES.map((template) => [template.id, template]),
);

export const CARD_ASPECTS: Array<{ id: CardAspect; label: string; ratio: string }> = [
  { id: "portrait", label: "Portrait 4:5", ratio: "4 / 5" },
  { id: "landscape", label: "Landscape 16:9", ratio: "16 / 9" },
  { id: "square", label: "Square 1:1", ratio: "1 / 1" },
  { id: "story", label: "Story 9:16", ratio: "9 / 16" },
];
