// DEEPCAST world logic — pure and deterministic under a seed, so test.mjs can
// prove the trade-off: the deep pays more per cast AND snaps more lines.
import { SPECIES, BAITS, SPOTS, ZONES, upgradeStats } from "./data.js";

export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// Cast power 0..1 -> landing zone. The meter the player releases IS the decision:
// stop early for the safe shallows, push into the red for the deep.
export function zoneForPower(power) {
  if (power < 0.38) return 0;
  if (power < 0.72) return 1;
  return 2;
}

export function speciesWeights(zone, baitIdx, spotIdx, timeIdx) {
  const bait = BAITS[baitIdx], spot = SPOTS[spotIdx];
  return SPECIES.map((sp) => {
    let w = sp.w;
    if (sp.zone === zone) w *= 6;               // home zone dominates
    else if (Math.abs(sp.zone - zone) === 1) w *= 0.55; // neighbours wander in
    else w *= 0.05;                              // deep fish rarely visit shallows
    if (sp.bait === bait.family) w *= 2.6;       // favourite bait family
    if (sp.time === timeIdx) w *= 2.2;           // feeding time
    else if (sp.time !== -1) w *= 0.55;
    w *= spot.zoneW[sp.zone];
    return w;
  });
}

export function pickSpecies(zone, baitIdx, spotIdx, timeIdx, rng) {
  const ws = speciesWeights(zone, baitIdx, spotIdx, timeIdx);
  let total = 0;
  for (const w of ws) total += w;
  let r = rng() * total;
  for (let i = 0; i < ws.length; i++) {
    r -= ws[i];
    if (r <= 0) return i;
  }
  return ws.length - 1;
}

export function rollCatch(zone, baitIdx, spotIdx, timeIdx, rng, owned = new Set()) {
  const idx = pickSpecies(zone, baitIdx, spotIdx, timeIdx, rng);
  const sp = SPECIES[idx];
  const kg = sp.kg[0] + Math.pow(rng(), 1.6) * (sp.kg[1] - sp.kg[0]); // big ones are rare
  const stats = upgradeStats(owned);
  const coins = Math.max(1, Math.round(kg * sp.value * SPOTS[spotIdx].priceMod * stats.priceMul));
  return { idx, species: sp, kg, coins };
}

// Snap probability for one fight: zone base + spot modifier, cut by line upgrades,
// raised by a strong fish. This is the price of casting far.
export function snapChance(zone, spotIdx, species, owned = new Set()) {
  const stats = upgradeStats(owned);
  const base = ZONES[zone].snap + SPOTS[spotIdx].snapMod;
  return Math.max(0, Math.min(0.6, base * stats.snapMul * (0.7 + species.fight / 16)));
}

// One fight tick. Player holds to reel: progress rises, tension rises.
// Release: tension falls, slack grows. Tension 100 = snap check; slack full = escape.
// Fish surges (seeded) spike tension — deep, strong fish surge harder.
export function makeFight(species, zone, owned = new Set(), snapHazard = 0) {
  const stats = upgradeStats(owned);
  return {
    species, zone, progress: 0, tension: 18, slack: 0, snapHazard,
    slackMax: 2.6 * stats.slackMul, reelMul: stats.reelMul,
    surgeT: 1.2, surging: 0, done: null,
  };
}

export function stepFight(f, holding, dt, rng) {
  if (f.done) return f;
  f.surgeT -= dt;
  if (f.surgeT <= 0) {
    f.surging = 0.55 + rng() * 0.5;
    f.tension = Math.min(100, f.tension + 5 + f.species.fight * 0.8); // the lunge
    f.surgeT = 1.4 + rng() * 1.8 - f.species.fight * 0.07;
  }
  if (f.surging > 0) f.surging -= dt;
  const surge = f.surging > 0 ? 1 : 0;
  if (holding) {
    f.progress += dt * 0.24 * f.reelMul * (1 - f.species.fight / 30) * (surge ? 0.4 : 1);
    f.tension += dt * (19 + f.species.fight * 3.3) * (surge ? 1.85 : 1);
    f.slack = Math.max(0, f.slack - dt * 2.2);
  } else {
    f.tension -= dt * 54;
    f.progress = Math.max(0, f.progress - dt * 0.0022 * f.species.fight);
    f.slack += dt * (f.tension < 12 ? 1 : 0.25);
  }
  f.tension = Math.max(0, Math.min(100, f.tension));
  // Greedy reeling in the red is where lines die: snap hazard scales with
  // how deep you cast and how strong the fish is; easing off avoids it.
  if (f.tension > 86 && rng() < f.snapHazard * dt * 0.28) f.done = "snapped";
  else if (f.progress >= 1) f.done = "caught";
  else if (f.slack >= f.slackMax) f.done = "escaped";
  else if (f.tension >= 100 && rng() < f.snapHazard * 1.6) f.done = "snapped";
  return f;
}

// Bot policy for tests + balance: reel while tension < 62, rest above it.
export function simulateFight(species, zone, spotIdx, owned, rng) {
  const f = makeFight(species, zone, owned, snapChance(zone, spotIdx, species, owned));
  const dt = 1 / 30;
  for (let t = 0; t < 30 * 40 && !f.done; t++) {
    // competent-but-greedy bot: reels into the amber, eases in the red
    stepFight(f, f.tension < 82, dt, rng);
  }
  return f.done || "escaped";
}

// Expected coins per cast in a zone (bot fight, bait cost subtracted).
export function zoneEV(zone, baitIdx, spotIdx, timeIdx, owned, trials, seed) {
  const rng = makeRng(seed);
  let coins = 0, snaps = 0, caught = 0;
  for (let i = 0; i < trials; i++) {
    const c = rollCatch(zone, baitIdx, spotIdx, timeIdx, rng, owned);
    const res = simulateFight(c.species, zone, spotIdx, owned, rng);
    if (res === "caught") { coins += c.coins; caught++; }
    if (res === "snapped") snaps++;
    coins -= BAITS[baitIdx].cost;
  }
  return { ev: coins / trials, snapRate: snaps / trials, catchRate: caught / trials };
}
