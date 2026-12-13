// DEEPCAST — cast far for rare fish and risk the snap, or bank safe shallows.
// 24 species x 8 baits x 6 spots x 12 upgrades. One decision, every cast:
// where on the meter do you dare to release?
import { SPECIES, BAITS, SPOTS, ZONES, UPGRADES, upgradeStats } from "./data.js";
import { makeRng, zoneForPower, rollCatch, snapChance, makeFight, stepFight } from "./world.js";
import { render, W, H, SURFACE, ZONE_X } from "./render.js";
import { ensureAudio, toggleMute, sfx } from "./audio.js";
import { applyShot } from "./shots.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const params = new URLSearchParams(location.search);
const rng = makeRng(parseInt(params.get("seed") || "7", 10) || 7);

const G = {
  t: 0, mode: "idle", overlay: "none",
  power: 0, powerDir: 1, aimZone: 0, zone: 0, holding: false,
  bobber: { x: ZONE_X[0], y: SURFACE }, flightT: 0, flightFrom: null, flightTo: null,
  waitT: 0, biteT: 0, pending: null, fight: null, catchInfo: null, catchT: 0,
  coins: 40, dayWorth: 0, caughtCount: 0, castsDone: 0, snaps: 0,
  journal: new Map(), owned: new Set(),
  spotIdx: 0, baitIdx: 0, timeIdx: 1, catchesAtTime: 0,
  particles: [], floats: [], ambient: [], trauma: 0,
  msg: "", msgT: 0, msgColor: "#fff", rodTip: { x: 460, y: 300 }, reelSfxT: 0,
};

// ambient silhouettes: small in the shallows, giants in the deep
for (let i = 0; i < 18; i++) {
  const zone = i < 7 ? 0 : i < 13 ? 1 : 2;
  const pool = SPECIES.map((s, idx) => [s, idx]).filter(([s]) => s.zone === zone);
  const [sp, idx] = pool[Math.floor(rng() * pool.length)];
  G.ambient.push({
    idx, zone, x: 380 + rng() * 860, y: SURFACE + 60 + rng() * 180,
    len: 34 + sp.fight * 7 + rng() * 22, dir: rng() < 0.5 ? 1 : -1,
    speed: 9 + rng() * 16, phase: rng() * 9,
  });
}

function say(msg, color = "#ffffff", dur = 2.2) { G.msg = msg; G.msgColor = color; G.msgT = dur; }
function burst(x, y, n, colors, speed = 190, r = 4) {
  for (let i = 0; i < n; i++) {
    const a = rng() * Math.PI * 2, v = speed * (0.3 + rng() * 0.9);
    G.particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120, r: 2 + rng() * r,
      color: colors[Math.floor(rng() * colors.length)], life: 0.7, maxLife: 0.7 });
  }
}
function floatText(text, x, y, color = "#ffd94d", size = 30) {
  G.floats.push({ text, x, y, color, size, life: 1.5 });
}

function startCharge() {
  if (G.mode !== "idle" || G.overlay !== "none") return;
  const bait = BAITS[G.baitIdx];
  if (G.coins < bait.cost) { say(`Not enough coins for ${bait.name} — press E for cheaper bait`, "#ff9a8a"); return; }
  G.mode = "charging"; G.power = 0; G.powerDir = 1;
}
function releaseCast() {
  if (G.mode !== "charging") return;
  const bait = BAITS[G.baitIdx];
  G.coins -= bait.cost;
  G.zone = zoneForPower(G.power);
  G.castsDone++;
  const targetX = ZONE_X[G.zone] + (rng() - 0.5) * 90;
  G.flightFrom = { ...G.rodTip };
  G.flightTo = { x: targetX, y: SURFACE };
  G.flightT = 0; G.mode = "flight";
  sfx.cast();
  if (G.zone === 2) say("THE DEEP — rare fish, snap risk!", "#ff9a8a", 1.6);
  else if (G.zone === 0) say("Safe shallows", "#7ef0a8", 1.2);
}
function landCast() {
  G.mode = "waiting";
  G.bobber = { ...G.flightTo };
  const stats = upgradeStats(G.owned);
  const [lo, hi] = ZONES[G.zone].biteWait;
  G.waitT = (lo + rng() * (hi - lo)) * stats.biteMul / BAITS[G.baitIdx].pull[G.zone];
  G.pending = rollCatch(G.zone, G.baitIdx, G.spotIdx, G.timeIdx, rng, G.owned);
  burst(G.bobber.x, SURFACE, 26, ["#ffffff", "#bfe9f7", "#7ecbe8"], 210);
  sfx.splash();
}
function hook() {
  if (G.mode === "bite") {
    G.mode = "fight";
    G.fight = makeFight(G.pending.species, G.zone, G.owned, snapChance(G.zone, G.spotIdx, G.pending.species, G.owned));
    burst(G.bobber.x, SURFACE, 30, ["#ffffff", "#ffd94d"], 240);
    G.trauma = Math.min(1, G.trauma + 0.35);
    sfx.hook();
    say(`${G.pending.species.name} hooked!`, "#ffd94d", 1.6);
  } else if (G.mode === "waiting") {
    say("Too soon — wait for the !", "#ff9a8a", 1.4);
    G.waitT += 0.9;
  }
}
function endFight(result) {
  const c = G.pending;
  if (result === "caught") {
    const isNew = !G.journal.has(c.idx);
    const rec = G.journal.get(c.idx) || { count: 0, bestKg: 0, coins: 0 };
    rec.count++; rec.bestKg = Math.max(rec.bestKg, c.kg); rec.coins += c.coins;
    G.journal.set(c.idx, rec);
    G.coins += c.coins; G.dayWorth += c.coins; G.caughtCount++;
    G.catchInfo = { ...c, zone: G.zone, isNew };
    G.mode = "caught"; G.catchT = 0;
    burst(G.bobber.x, SURFACE - 30, 44, ["#ffd94d", "#ffffff", "#7ef0d4", c.species.color], 300, 5);
    floatText(`+${c.coins} 🪙`, 300, 300, "#ffd94d", 36);
    G.trauma = Math.min(1, G.trauma + 0.3);
    sfx.caught(c.species.value >= 120); setTimeout(() => sfx.coin(), 380);
    G.catchesAtTime++;
    if (G.catchesAtTime >= 4) { G.catchesAtTime = 0; G.timeIdx = (G.timeIdx + 1) % 4;
      say(`Time passes… now ${["DAWN", "DAY", "DUSK", "NIGHT"][G.timeIdx]} — different fish feed`, "#ffe9b0", 2.6); }
  } else if (result === "snapped") {
    G.snaps++; G.mode = "idle"; G.trauma = 1;
    burst(G.bobber.x, SURFACE, 36, ["#ff8a76", "#ffffff"], 280);
    say(`💥 LINE SNAPPED! The ${c.species.name} took your ${BAITS[G.baitIdx].name}. Deep casts bite back.`, "#ff8a76", 3);
    sfx.snap();
  } else {
    G.mode = "idle";
    say(`The ${c.species.name} slipped away… keep tension in the green.`, "#bfe3f2", 2.6);
    sfx.escape();
  }
  G.fight = null; G.pending = null;
}

function update(dt) {
  G.t += dt;
  G.trauma = Math.max(0, G.trauma - dt * 1.6);
  if (G.msgT > 0) G.msgT -= dt;
  for (const f of G.ambient) {
    f.x += f.dir * f.speed * dt;
    if (f.x > 1240) f.dir = -1;
    if (f.x < 370) f.dir = 1;
    f.y += Math.sin(G.t * 1.4 + f.phase) * 7 * dt;
  }
  G.particles = G.particles.filter((p) => {
    p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 620 * dt;
    return p.life > 0;
  });
  G.floats = G.floats.filter((f) => { f.life -= dt; f.y -= 44 * dt; return f.life > 0; });

  if (SHOT) { /* frozen screenshot scene: ambient + particles only */ }
  else if (G.mode === "charging") {
    const stats = upgradeStats(G.owned);
    G.power += G.powerDir * dt * 0.85 * stats.meterMul;
    if (G.power >= 1) { G.power = 1; G.powerDir = -1; }
    if (G.power <= 0) { G.power = 0; G.powerDir = 1; }
    G.aimZone = zoneForPower(G.power);
  } else if (G.mode === "flight") {
    G.flightT += dt * 1.7;
    const t = Math.min(1, G.flightT);
    G.bobber.x = G.flightFrom.x + (G.flightTo.x - G.flightFrom.x) * t;
    G.bobber.y = G.flightFrom.y + (G.flightTo.y - G.flightFrom.y) * t - Math.sin(t * Math.PI) * 190;
    if (t >= 1) landCast();
  } else if (G.mode === "waiting") {
    G.waitT -= dt;
    if (G.waitT <= 0) { G.mode = "bite"; G.biteT = 0.95; sfx.bite(); burst(G.bobber.x, SURFACE, 16, ["#ffffff", "#ffd94d"], 170); }
  } else if (G.mode === "bite") {
    G.biteT -= dt;
    if (G.biteT <= 0) { G.mode = "idle"; say("It stole the bait… press SPACE on the !", "#ff9a8a", 2.2); G.pending = null; }
  } else if (G.mode === "fight" && G.fight) {
    stepFight(G.fight, G.holding, dt, rng);
    if (G.holding) { G.reelSfxT -= dt; if (G.reelSfxT <= 0) { sfx.reel(); G.reelSfxT = 0.16; } }
    if (G.fight.done) endFight(G.fight.done);
  } else if (G.mode === "caught") {
    G.catchT += dt;
    if (G.catchT > 2.6) { G.mode = "idle"; G.catchInfo = null; }
  }
}

// input — keyboard + mouse, playable in under 5 seconds
function press() {
  ensureAudio();
  if (G.overlay !== "none") return;
  if (G.mode === "idle") { G.holding = true; startCharge(); }
  else if (G.mode === "waiting" || G.mode === "bite") hook();
  else if (G.mode === "fight") G.holding = true;
  else if (G.mode === "caught") { G.mode = "idle"; G.catchInfo = null; }
}
function release() {
  G.holding = false;
  if (G.mode === "charging") releaseCast();
}
addEventListener("keydown", (e) => {
  if (e.repeat) return;
  const k = e.key.toLowerCase();
  if (k === " " || k === "arrowup") { e.preventDefault(); press(); }
  else if (k === "j") { ensureAudio(); G.overlay = G.overlay === "journal" ? "none" : "journal"; }
  else if (k === "b") { ensureAudio(); G.overlay = G.overlay === "shop" ? "none" : "shop"; }
  else if (k === "escape") G.overlay = "none";
  else if (k === "m") say(toggleMute() ? "Muted" : "Sound on", "#bfe3f2", 1.2);
  else if (k === "q" || k === "e") {
    if (G.mode === "idle") {
      G.baitIdx = (G.baitIdx + (k === "e" ? 1 : BAITS.length - 1)) % BAITS.length;
      say(`Bait: ${BAITS[G.baitIdx].name}`, "#ffffff", 1.2);
    }
  } else if (G.overlay === "shop" && "1234567890-=".includes(k)) {
    const i = "1234567890-=".indexOf(k), u = UPGRADES[i];
    if (u && !G.owned.has(u.id) && G.coins >= u.cost) {
      G.coins -= u.cost; G.owned.add(u.id); sfx.buy();
      say(`Bought ${u.name} — ${u.desc}`, "#7ef0a8", 2.4);
    } else if (u && !G.owned.has(u.id)) say(`Need ${u.cost} 🪙 for ${u.name}`, "#ff9a8a", 1.6);
  } else if ("123456".includes(k) && G.mode === "idle" && G.overlay === "none") {
    G.spotIdx = parseInt(k, 10) - 1;
    say(`${SPOTS[G.spotIdx].name} — dock pays x${SPOTS[G.spotIdx].priceMod}`, "#a8e6c8", 2);
  }
});
addEventListener("keyup", (e) => { if (e.key === " " || e.key === "ArrowUp") release(); });
canvas.addEventListener("mousedown", press);
addEventListener("mouseup", release);
canvas.addEventListener("touchstart", (e) => { e.preventDefault(); press(); }, { passive: false });
addEventListener("touchend", release);

// read-only QA hook (Playwright asserts progression; not a cheat path)
window.__gameState = () => ({
  mode: G.mode, zone: G.zone, coins: G.coins, caught: G.caughtCount,
  species: G.journal.size, casts: G.castsDone, snaps: G.snaps,
  spot: SPOTS[G.spotIdx].name, bait: BAITS[G.baitIdx].name, dayWorth: G.dayWorth,
});

const SHOT = params.get("shot");
applyShot(G, SHOT, { say, burst, floatText });

let last = performance.now(), acc = 0;
function frame(now) {
  acc += Math.min(0.25, (now - last) / 1000); last = now;
  const step = 1 / 60;
  while (acc >= step) { update(step); acc -= step; }
  render(ctx, G);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
