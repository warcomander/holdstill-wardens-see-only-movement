// Six noon districts, five heists each: 30 market heists in all.
// Every district re-skins the stalls, floor, props and prime sack so a
// screenshot from one never looks like a screenshot from another.
export const DISTRICTS = [
  { name: "Spice Rows", floor: "#e8c98f", tile: "#dcb878", rug: "#b33a3a",
    awnings: ["#c0392b", "#e67e22", "#d4ac0d", "#7d3c98"], prime: "Saffron Heart",
    props: ["spice-pile", "sack", "crate", "brass-pot", "rug", "lantern-string"] },
  { name: "Fish Harbor", floor: "#c9d6c5", tile: "#b7c8b2", rug: "#2471a3",
    awnings: ["#2471a3", "#17a589", "#f39c12", "#5d6d7e"], prime: "Pearl Salt Crown",
    props: ["fish-crate", "barrel", "net", "bucket", "rope-coil", "gull-post"] },
  { name: "Textile Arcade", floor: "#e6cdb4", tile: "#d9b995", rug: "#7d3c98",
    awnings: ["#7d3c98", "#c2185b", "#00897b", "#ef6c00"], prime: "Indigo Moon Cloth",
    props: ["cloth-bolt", "rug", "crate", "dye-vat", "lantern-string", "sack"] },
  { name: "Fruit Court", floor: "#eed9a4", tile: "#e2c78a", rug: "#229954",
    awnings: ["#229954", "#e67e22", "#c0392b", "#f1c40f"], prime: "Golden Durian Seal",
    props: ["fruit-pyramid", "crate", "sack", "palm-pot", "rug", "cart"] },
  { name: "Brass Bazaar", floor: "#dfc49a", tile: "#d0ae7c", rug: "#935116",
    awnings: ["#935116", "#b03a2e", "#1a5276", "#7d6608"], prime: "Saffron Heart",
    props: ["brass-pot", "crate", "sack", "spice-pile", "rug", "lantern-string"] },
  { name: "Captain's Plaza", floor: "#d5c6a8", tile: "#c4b28e", rug: "#641e16",
    awnings: ["#641e16", "#1a5276", "#7d6608", "#4a235a"], prime: "Noon Bell Clapper",
    props: ["fountain", "crate", "banner-pole", "brass-pot", "rug", "cart"] },
];

export const CAPTAINS = [
  { name: "CAPTAIN RUE", district: 0, trait: "wide sweep, slow turn" },
  { name: "CAPTAIN SABLE", district: 1, trait: "long cone, harbour eyes" },
  { name: "CAPTAIN VELVET", district: 2, trait: "spots creeping cloth" },
  { name: "CAPTAIN MANGO", district: 3, trait: "fast feet, short fuse" },
  { name: "CAPTAIN NOON", district: 5, trait: "sees statues breathe" },
];

// Deterministic layout per heist: stall rows with gaps, patrol lanes
// between them, prime sack deep in the market, exit gate at the top.
export function heistLayout(heistIndex) {
  const district = DISTRICTS[Math.floor(heistIndex / 5) % 6];
  const tier = heistIndex % 5;
  const seed = 1234 + heistIndex * 977;
  const rnd = mulberry(seed);
  const stalls = [];
  const rows = [150, 292, 434, 576];
  rows.forEach((y, r) => {
    let x = 44 + Math.floor(rnd() * 30);
    while (x < 700) {
      const w = 118 + Math.floor(rnd() * 54);
      stalls.push({ x, y, w, h: 74, awning: district.awnings[(r + stalls.length) % 4],
        stallKind: (heistIndex * 7 + stalls.length * 3) % 42 });
      x += w + 96 + Math.floor(rnd() * 70);
    }
  });
  const guards = 3 + Math.min(4, tier + Math.floor(heistIndex / 10));
  return {
    index: heistIndex, district, tier, stalls, guardCount: guards,
    prime: { x: 600 + Math.floor(rnd() * 90), y: 116 },
    exit: { x: 770, y: 92, w: 84, h: 54 },
    start: { x: 70, y: 672 },
    bellSeconds: 150 - tier * 12,
    captain: tier === 4 ? CAPTAINS[Math.min(4, Math.floor(heistIndex / 6))] : null,
  };
}

export function mulberry(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
