// DEEPCAST data — every number in the title is counted from these tables by test.mjs.
// 24 species x 8 baits x 6 spots x 12 upgrades. Zones: 0 shallows (safe),
// 1 midwater, 2 deep (rare fish, line-snap risk). Times: 0 dawn, 1 day, 2 dusk, 3 night.

export const ZONES = [
  { id: 0, name: "SAFE SHALLOWS", tag: "safe catch", snap: 0.00, biteWait: [1.2, 3.0] },
  { id: 1, name: "MIDWATER", tag: "better fish", snap: 0.06, biteWait: [1.8, 4.2] },
  { id: 2, name: "THE DEEP", tag: "RARE + SNAP RISK", snap: 0.16, biteWait: [2.4, 5.5] },
];

export const TIMES = ["DAWN", "DAY", "DUSK", "NIGHT"];

// bait: attraction profile per zone + species-family pull. cost = coins per cast.
export const BAITS = [
  { id: "worm",    name: "Garden Worm",   cost: 0, pull: [1.3, 1.0, 0.7], family: "small",  color: "#e58aa5" },
  { id: "bread",   name: "Bread Crust",   cost: 1, pull: [1.5, 0.8, 0.5], family: "small",  color: "#e8cf9a" },
  { id: "cricket", name: "Cricket",       cost: 2, pull: [1.1, 1.2, 0.8], family: "jumper", color: "#9acD6a" },
  { id: "shrimp",  name: "River Shrimp",  cost: 3, pull: [0.9, 1.3, 1.0], family: "hunter", color: "#f2a65a" },
  { id: "minnow",  name: "Live Minnow",   cost: 4, pull: [0.7, 1.3, 1.2], family: "hunter", color: "#a8c8e8" },
  { id: "squid",   name: "Squid Strip",   cost: 6, pull: [0.5, 1.0, 1.5], family: "deep",   color: "#c9a8e8" },
  { id: "glow",    name: "Glow Lure",     cost: 8, pull: [0.6, 1.1, 1.6], family: "deep",   color: "#7ef0d4" },
  { id: "gold",    name: "Golden Fly",    cost: 12, pull: [0.8, 1.2, 1.8], family: "royal", color: "#ffd94d" },
];

// species: zone = home zone, bait = favourite family, time = favourite time (-1 any),
// kg = [min,max] weight, value = coins per kg, fight = strength 1..10, rarity weight base.
export const SPECIES = [
  { name: "Puddle Guppy",    zone: 0, bait: "small",  time: -1, kg: [0.05, 0.3],  value: 8,   fight: 1, w: 100, color: "#8fd0e8", fin: "#5aa8c8" },
  { name: "Mudskipper",      zone: 0, bait: "small",  time: 0,  kg: [0.1, 0.5],   value: 10,  fight: 1, w: 90,  color: "#b8a888", fin: "#8a7a5c" },
  { name: "Sunny Perch",     zone: 0, bait: "small",  time: 1,  kg: [0.2, 0.9],   value: 14,  fight: 2, w: 80,  color: "#f2c14e", fin: "#e08a3c" },
  { name: "Reed Roach",      zone: 0, bait: "small",  time: -1, kg: [0.2, 1.1],   value: 12,  fight: 2, w: 78,  color: "#c8d4d8", fin: "#e86a5a" },
  { name: "Jumping Bleak",   zone: 0, bait: "jumper", time: 2,  kg: [0.15, 0.7],  value: 18,  fight: 3, w: 60,  color: "#d8ecf4", fin: "#7ab8d8" },
  { name: "Pond Carp",       zone: 0, bait: "small",  time: 1,  kg: [0.8, 3.5],   value: 16,  fight: 4, w: 45,  color: "#d8a860", fin: "#b87f3a" },
  { name: "Dusk Catfish",    zone: 0, bait: "hunter", time: 3,  kg: [1.0, 4.5],   value: 22,  fight: 5, w: 34,  color: "#6a7a8c", fin: "#46586a" },
  { name: "Ember Koi",       zone: 0, bait: "royal",  time: 2,  kg: [0.6, 2.2],   value: 70,  fight: 4, w: 8,   color: "#f2784b", fin: "#fff2e0" },
  { name: "Silver Bream",    zone: 1, bait: "small",  time: 1,  kg: [0.5, 2.0],   value: 20,  fight: 3, w: 70,  color: "#dfe8ee", fin: "#9ab4c4" },
  { name: "Striped Bass",    zone: 1, bait: "hunter", time: 0,  kg: [0.8, 3.8],   value: 30,  fight: 6, w: 52,  color: "#7a9a8c", fin: "#3c5c4c" },
  { name: "Rainbow Trout",   zone: 1, bait: "jumper", time: 0,  kg: [0.4, 2.4],   value: 42,  fight: 6, w: 44,  color: "#e88aa8", fin: "#5aa87a" },
  { name: "Amber Pike",      zone: 1, bait: "hunter", time: 2,  kg: [1.2, 5.5],   value: 38,  fight: 7, w: 36,  color: "#8ca85c", fin: "#e8c85c" },
  { name: "Moon Eel",        zone: 1, bait: "deep",   time: 3,  kg: [0.6, 3.0],   value: 55,  fight: 6, w: 28,  color: "#8c9ad8", fin: "#c8d4ff" },
  { name: "Copper Salmon",   zone: 1, bait: "jumper", time: 1,  kg: [1.5, 6.0],   value: 60,  fight: 8, w: 24,  color: "#e89a7a", fin: "#8c4c3c" },
  { name: "Lantern Fish",    zone: 1, bait: "deep",   time: 3,  kg: [0.3, 1.2],   value: 70,  fight: 5, w: 12,  color: "#4c6a9a", fin: "#ffe98a" },
  { name: "Glass Tetra",     zone: 1, bait: "royal",  time: 0,  kg: [0.1, 0.6],   value: 95,  fight: 4, w: 7,   color: "#bdf0e8", fin: "#ffffff" },
  { name: "Abyss Cod",       zone: 2, bait: "deep",   time: -1, kg: [1.5, 6.0],   value: 26,  fight: 8, w: 40,  color: "#5c7a8c", fin: "#33485c" },
  { name: "Thornback Ray",   zone: 2, bait: "hunter", time: 2,  kg: [2.0, 8.0],   value: 32,  fight: 9, w: 30,  color: "#9a8c7a", fin: "#6a5c4c" },
  { name: "Violet Marlin",   zone: 2, bait: "hunter", time: 1,  kg: [3.0, 12.0],  value: 48, fight: 10, w: 20, color: "#6a5ac8", fin: "#3c2c8c" },
  { name: "Ghost Sturgeon",  zone: 2, bait: "deep",   time: 3,  kg: [4.0, 16.0],  value: 55, fight: 10, w: 14, color: "#d8dce2", fin: "#8c96a4" },
  { name: "Magma Grouper",   zone: 2, bait: "deep",   time: 2,  kg: [2.5, 10.0],  value: 66, fight: 9, w: 11, color: "#c85c3c", fin: "#7a2c1c" },
  { name: "Starlight Tuna",  zone: 2, bait: "royal",  time: 3,  kg: [4.0, 18.0],  value: 90, fight: 10, w: 7,  color: "#3c5a9a", fin: "#ffe98a" },
  { name: "The Old Snapper", zone: 2, bait: "royal",  time: -1, kg: [5.0, 20.0],  value: 120, fight: 10, w: 4,  color: "#b84c5c", fin: "#5c1c28" },
  { name: "Aurora Leviathan",zone: 2, bait: "royal",  time: 3,  kg: [8.0, 28.0],  value: 220, fight: 10, w: 2,  color: "#5ce8c8", fin: "#b48cff" },
];

// spots: palette + species weight multipliers by zone (deep shelf closer/farther),
// snapMod shifts snap risk, priceMod = what the dock pays here.
export const SPOTS = [
  { name: "Willow Dock",    sky: ["#aee3f5", "#e8f7ee"], hill: "#7ab87a", hill2: "#4c8c5c", water: ["#3fa8c8", "#14607e"], snapMod: 0.0,   priceMod: 1.0, zoneW: [1.2, 1.0, 0.8] },
  { name: "Ember Cove",     sky: ["#ffd9a0", "#ffeecf"], hill: "#c88a5c", hill2: "#9a5c3c", water: ["#e89a5c", "#7a4c6a"], snapMod: 0.02,  priceMod: 1.15, zoneW: [1.0, 1.1, 1.0] },
  { name: "Mistral Falls",  sky: ["#c8e4f0", "#f2f8f4"], hill: "#6aa89a", hill2: "#3c7a6a", water: ["#4cb8b0", "#166a72"], snapMod: -0.02, priceMod: 1.05, zoneW: [0.9, 1.3, 0.9] },
  { name: "Lantern Bay",    sky: ["#3c4c8c", "#8c6ab8"], hill: "#3c4c6a", hill2: "#28344c", water: ["#2c5a8c", "#102c4c"], snapMod: 0.03,  priceMod: 1.25, zoneW: [0.8, 1.0, 1.3] },
  { name: "Coral Shelf",    sky: ["#a8f0e0", "#eafff4"], hill: "#5cc8a8", hill2: "#2c9a7a", water: ["#2cc8c0", "#0c6a8c"], snapMod: 0.01,  priceMod: 1.2,  zoneW: [1.0, 1.2, 1.1] },
  { name: "The Snapper Deep", sky: ["#8cb8d8", "#dceef8"], hill: "#5c7a9a", hill2: "#3c5a7a", water: ["#2c7ab8", "#0a3c66"], snapMod: 0.05,  priceMod: 1.5,  zoneW: [0.6, 0.9, 1.6] },
];

// 12 upgrades: each is a real, testable effect. line = snap resistance,
// reel = fight progress speed, rod = cast control (slower meter), charm = bite speed,
// net = slack tolerance, scale = price bonus.
export const UPGRADES = [
  { id: "line1",  name: "Braided Line",    cost: 60,   desc: "Snap risk -40%",            effect: { snapMul: 0.6 } },
  { id: "line2",  name: "Steel Leader",    cost: 220,  desc: "Snap risk -70% total",      effect: { snapMul: 0.3 } },
  { id: "reel1",  name: "Smooth Reel",     cost: 80,   desc: "Reel 35% faster",           effect: { reelMul: 1.35 } },
  { id: "reel2",  name: "Tournament Reel", cost: 300,  desc: "Reel 80% faster total",     effect: { reelMul: 1.8 } },
  { id: "rod1",   name: "Bamboo Rod",      cost: 70,   desc: "Cast meter 25% slower",     effect: { meterMul: 0.75 } },
  { id: "rod2",   name: "Carbon Rod",      cost: 260,  desc: "Cast meter 45% slower",     effect: { meterMul: 0.55 } },
  { id: "charm1", name: "Scent Charm",     cost: 90,   desc: "Bites 30% sooner",          effect: { biteMul: 0.7 } },
  { id: "charm2", name: "Tide Bell",       cost: 320,  desc: "Bites 55% sooner total",    effect: { biteMul: 0.45 } },
  { id: "net1",   name: "Wide Net",        cost: 110,  desc: "Slack tolerance +60%",      effect: { slackMul: 1.6 } },
  { id: "net2",   name: "Dock Crane",      cost: 380,  desc: "Slack tolerance +140%",     effect: { slackMul: 2.4 } },
  { id: "scale1", name: "Honest Scale",    cost: 130,  desc: "Dock pays +25%",            effect: { priceMul: 1.25 } },
  { id: "scale2", name: "Golden Scale",    cost: 450,  desc: "Dock pays +60% total",      effect: { priceMul: 1.6 } },
];

export function upgradeStats(owned) {
  const s = { snapMul: 1, reelMul: 1, meterMul: 1, biteMul: 1, slackMul: 1, priceMul: 1 };
  for (const u of UPGRADES) if (owned.has(u.id)) Object.assign(s, u.effect);
  return s;
}
