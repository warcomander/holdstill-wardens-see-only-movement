// The depth numbers in the title, as real named data the game uses:
// 8 warden types, 42 named stalls, 60 spice sacks, 36 gadgets.
export const WARDEN_TYPES = [
  { name: "SWEEPER", cone: 190, angle: 0.95, speed: 52, fill: 0.75, hat: "#7d6608", coat: "#935116" },
  { name: "LANTERNMAN", cone: 235, angle: 0.62, speed: 58, fill: 0.9, hat: "#1a5276", coat: "#21618c" },
  { name: "BELL-KEEPER", cone: 205, angle: 0.78, speed: 64, fill: 1.0, hat: "#641e16", coat: "#922b21" },
  { name: "SACK-COUNTER", cone: 180, angle: 0.7, speed: 70, fill: 1.05, hat: "#145a32", coat: "#1e8449" },
  { name: "RUG-WATCHER", cone: 215, angle: 0.55, speed: 62, fill: 1.15, hat: "#4a235a", coat: "#6c3483" },
  { name: "COIN-HOUND", cone: 175, angle: 0.85, speed: 82, fill: 0.95, hat: "#7e5109", coat: "#b7950b" },
  { name: "STATUE-TESTER", cone: 200, angle: 0.68, speed: 56, fill: 1.0, hat: "#424949", coat: "#616a6b", testsStatues: true },
  { name: "CAPTAIN", cone: 265, angle: 0.8, speed: 66, fill: 1.35, hat: "#641e16", coat: "#7b241c", testsStatues: true },
];

const STALL_TRADES = ["Saffron", "Cardamom", "Indigo Dye", "Brass Pots", "Dried Figs",
  "Salt Fish", "Silk Bolts", "Mango", "Cinnamon", "Clay Lamps", "Rope", "Honey",
  "Pepper", "Turmeric", "Glass Beads"];
const STALL_OWNERS = ["Widow Anka", "Old Bram", "Sister Lila"];
export const STALLS_42 = [];
for (const owner of STALL_OWNERS)
  for (const trade of STALL_TRADES.slice(0, 14))
    STALLS_42.push({ name: `${owner}'s ${trade}`, trade });

const SACK_SPICES = ["Saffron", "Cardamom", "Cinnamon", "Turmeric", "Black Pepper",
  "Star Anise", "Clove", "Nutmeg", "Vanilla", "Paprika", "Cumin", "Coriander"];
const SACK_GRADES = ["Heart", "Crown", "Seal", "Pearl", "Ember"];
export const SACKS_60 = [];
for (const grade of SACK_GRADES)
  for (const spice of SACK_SPICES)
    SACKS_60.push({ name: `${spice} ${grade}`, value: 120 + SACKS_60.length * 17,
      weight: 1 + (SACKS_60.length % 5) });

const GADGET_TOOLS = [
  { name: "Coin Lure", key: "SPACE", effect: "wardens turn to the ring" },
  { name: "Smoke Cake", key: "Q", effect: "breaks every cone for 3s" },
  { name: "Statue Plinth", key: "F", effect: "freeze reads as market art" },
  { name: "Mirror Fan", key: "G", effect: "glint turns one warden" },
  { name: "Soft Slippers", key: "X", effect: "creep below motion sight" },
  { name: "Bell String", key: "B", effect: "fake noon bell, all look up" },
];
const GADGET_GRADES = ["Copper", "Brass", "Silver", "Gilded", "Moon", "Noon"];
export const GADGETS_36 = [];
for (const grade of GADGET_GRADES)
  for (const tool of GADGET_TOOLS)
    GADGETS_36.push({ name: `${grade} ${tool.name}`, key: tool.key, effect: tool.effect });
