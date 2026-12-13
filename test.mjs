// DEEPCAST logic tests — counts in the title are counted here, and the core
// trade-off is proven by simulation: the deep pays more AND snaps more.
import { SPECIES, BAITS, SPOTS, ZONES, UPGRADES, upgradeStats } from "./game/src/data.js";
import { makeRng, zoneForPower, speciesWeights, rollCatch, snapChance, zoneEV } from "./game/src/world.js";

let checks = 0, failed = 0;
function ok(cond, label) {
  checks++;
  if (!cond) { failed++; console.error("FAIL:", label); }
}

// --- counted depth (title numbers) ---
ok(SPECIES.length === 24, "24 species");
ok(BAITS.length === 8, "8 baits");
ok(SPOTS.length === 6, "6 spots");
ok(UPGRADES.length === 12, "12 upgrades");
ok(ZONES.length === 3, "3 cast zones");
for (const z of [0, 1, 2]) ok(SPECIES.filter((s) => s.zone === z).length === 8, `8 species home in zone ${z}`);
ok(new Set(SPECIES.map((s) => s.name)).size === 24, "species names unique");
ok(new Set(BAITS.map((b) => b.id)).size === 8, "bait ids unique");
ok(new Set(UPGRADES.map((u) => u.id)).size === 12, "upgrade ids unique");
for (const sp of SPECIES) {
  ok(sp.kg[0] > 0 && sp.kg[1] > sp.kg[0], `${sp.name} weight range`);
  ok(sp.value > 0 && sp.fight >= 1 && sp.fight <= 10, `${sp.name} value/fight`);
  ok(BAITS.some((b) => b.family === sp.bait), `${sp.name} favourite bait family exists`);
}
for (const b of BAITS) ok(b.pull.length === 3 && b.pull.every((p) => p > 0), `${b.name} pull profile`);
for (const s of SPOTS) ok(s.priceMod >= 1 && s.zoneW.length === 3, `${s.name} spot profile`);

// --- cast meter zones ---
ok(zoneForPower(0) === 0 && zoneForPower(0.37) === 0, "early release = safe shallows");
ok(zoneForPower(0.38) === 1 && zoneForPower(0.71) === 1, "mid release = midwater");
ok(zoneForPower(0.72) === 2 && zoneForPower(1) === 2, "full power = the deep");

// --- species pools: home zone dominates, bait + time matter ---
{
  const wShallow = speciesWeights(0, 0, 0, 1);
  const wDeep = speciesWeights(2, 6, 0, 3);
  const share = (ws, zone) => {
    let a = 0, t = 0;
    ws.forEach((w, i) => { t += w; if (SPECIES[i].zone === zone) a += w; });
    return a / t;
  };
  ok(share(wShallow, 0) > 0.75, `shallows mostly shallow fish (${share(wShallow, 0).toFixed(2)})`);
  ok(share(wDeep, 2) > 0.8, `deep mostly deep fish (${share(wDeep, 2).toFixed(2)})`);
  ok(share(wDeep, 0) < 0.03, "deep rarely wastes your cast on guppies");
  // every species is reachable somewhere: some zone/bait/time gives it real weight
  for (let i = 0; i < SPECIES.length; i++) {
    let best = 0;
    for (let z = 0; z < 3; z++) for (let b = 0; b < 8; b++) for (let t = 0; t < 4; t++)
      best = Math.max(best, speciesWeights(z, b, 5, t)[i]);
    ok(best > 20, `${SPECIES[i].name} reachable (best weight ${best.toFixed(0)})`);
  }
}

// --- snap risk: deep > mid > shallows, line upgrades cut it ---
{
  const strong = SPECIES.find((s) => s.name === "Violet Marlin");
  const s0 = snapChance(0, 0, strong), s1 = snapChance(1, 0, strong), s2 = snapChance(2, 0, strong);
  ok(s0 === 0 && s1 > 0 && s2 > s1 * 2, `snap gradient safe<mid<deep (${s0}, ${s1.toFixed(3)}, ${s2.toFixed(3)})`);
  const upgraded = snapChance(2, 0, strong, new Set(["line1", "line2"]));
  ok(upgraded < s2 * 0.4, "steel leader cuts snap risk hard");
  ok(upgradeStats(new Set()).snapMul === 1, "no upgrades = base stats");
  ok(upgradeStats(new Set(["scale2"])).priceMul === 1.6, "golden scale price bonus");
}

// --- THE TRADE-OFF, simulated: 4000 bot casts per zone ---
{
  const shallow = zoneEV(0, 0, 0, 1, new Set(), 4000, 11);
  const mid = zoneEV(1, 3, 0, 1, new Set(), 4000, 22);
  const deep = zoneEV(2, 6, 0, 3, new Set(), 4000, 33);
  console.log(`EV/cast  shallows ${shallow.ev.toFixed(1)} coins, snap ${(shallow.snapRate * 100).toFixed(1)}%, caught ${(shallow.catchRate * 100).toFixed(0)}%`);
  console.log(`EV/cast  midwater ${mid.ev.toFixed(1)} coins, snap ${(mid.snapRate * 100).toFixed(1)}%, caught ${(mid.catchRate * 100).toFixed(0)}%`);
  console.log(`EV/cast  deep     ${deep.ev.toFixed(1)} coins, snap ${(deep.snapRate * 100).toFixed(1)}%, caught ${(deep.catchRate * 100).toFixed(0)}%`);
  ok(shallow.snapRate === 0, "shallows never snap");
  ok(deep.snapRate > 0.05, "deep snaps a real share of lines");
  ok(deep.ev > shallow.ev * 2.5, "deep pays >2.5x the shallows per cast");
  ok(mid.ev > shallow.ev, "midwater beats shallows");
  ok(shallow.catchRate > deep.catchRate, "shallows land more of what bites");
  // upgrades change the decision: steel leader makes the deep safer
  const deepUp = zoneEV(2, 6, 0, 3, new Set(["line1", "line2", "reel2"]), 4000, 33);
  console.log(`EV/cast  deep+gear ${deepUp.ev.toFixed(1)} coins, snap ${(deepUp.snapRate * 100).toFixed(1)}%`);
  ok(deepUp.snapRate < deep.snapRate * 0.6, "gear cuts deep snap rate");
  ok(deepUp.ev > deep.ev, "gear raises deep EV");
}

// --- economy sanity: a day of mixed casts funds the first upgrades ---
{
  const rng = makeRng(99);
  let coins = 40, caught = 0;
  for (let i = 0; i < 60; i++) {
    const zone = i % 3, bait = [0, 3, 6][zone];
    coins -= BAITS[bait].cost;
    const c = rollCatch(zone, bait, 0, 1, rng);
    if (rng() < [0.92, 0.8, 0.62][zone]) { coins += c.coins; caught++; }
  }
  console.log(`60 mixed casts -> ${coins} coins, ${caught} caught`);
  ok(coins > 300, "an hour of fishing funds real upgrades");
  ok(caught >= 35, "most casts land something");
}

// --- determinism ---
{
  const a = rollCatch(2, 7, 5, 3, makeRng(7));
  const b = rollCatch(2, 7, 5, 3, makeRng(7));
  ok(a.idx === b.idx && a.kg === b.kg && a.coins === b.coins, "same seed, same catch");
}

console.log(`\n${checks - failed}/${checks} checks passed`);
if (failed) process.exit(1);
