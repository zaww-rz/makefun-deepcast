// DEEPCAST renderer — layered water with real depth: sky, parallax hills,
// surface glitter, three depth bands (safe shallows -> the deep), light rays,
// fish silhouettes, a big angler whose rod bends, splash particles, floating coins.
import { SPECIES, BAITS, SPOTS, ZONES, TIMES, UPGRADES } from "./data.js";

export const W = 1280, H = 720, SURFACE = 428;
export const ZONE_X = [500, 790, 1115];           // landing spots per zone
const BANDS = [[330, 645], [645, 950], [950, 1280]];

const SKY_BY_TIME = [
  ["#f7c8a0", "#fdeeda"], ["#aee3f5", "#e8f7ee"], ["#f2a56b", "#f7d9b0"], ["#1d2a52", "#3c4c8c"],
];

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function text(ctx, s, x, y, size, color, align = "left", weight = 800) {
  ctx.font = `${weight} ${size}px system-ui, sans-serif`;
  ctx.textAlign = align; ctx.fillStyle = color;
  ctx.fillText(s, x, y);
}
function shadowText(ctx, s, x, y, size, color, align = "left") {
  ctx.font = `800 ${size}px system-ui, sans-serif`; ctx.textAlign = align;
  ctx.fillStyle = "rgba(6,24,38,.55)"; ctx.fillText(s, x + 2, y + 2);
  ctx.fillStyle = color; ctx.fillText(s, x, y);
}

export function drawFishShape(ctx, x, y, len, color, fin, flip = 1, wiggle = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(flip, 1);
  const h = len * 0.34, wag = Math.sin(wiggle) * len * 0.06;
  ctx.fillStyle = fin;                                   // tail
  ctx.beginPath();
  ctx.moveTo(-len * 0.42, 0); ctx.lineTo(-len * 0.68, -h * 0.75 + wag);
  ctx.lineTo(-len * 0.62, wag); ctx.lineTo(-len * 0.68, h * 0.75 + wag);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = color;                                 // body
  ctx.beginPath();
  ctx.ellipse(0, 0, len * 0.5, h * 0.62, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = fin;                                   // dorsal + pectoral
  ctx.beginPath(); ctx.ellipse(-len * 0.05, -h * 0.55, len * 0.2, h * 0.3, -0.4, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(len * 0.12, h * 0.3, len * 0.14, h * 0.22, 0.7, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,.35)";               // belly light
  ctx.beginPath(); ctx.ellipse(len * 0.05, h * 0.28, len * 0.34, h * 0.26, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#10222e";                             // eye
  ctx.beginPath(); ctx.arc(len * 0.34, -h * 0.12, Math.max(2, len * 0.045), 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#fff";
  ctx.beginPath(); ctx.arc(len * 0.36, -h * 0.18, Math.max(1, len * 0.018), 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawScene(ctx, G) {
  const spot = SPOTS[G.spotIdx];
  const sky = SKY_BY_TIME[G.timeIdx];
  let g = ctx.createLinearGradient(0, 0, 0, SURFACE);
  g.addColorStop(0, sky[0]); g.addColorStop(1, sky[1]);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, SURFACE);
  // sun / moon
  const sunX = [300, 950, 1080, 1050][G.timeIdx], sunY = [150, 105, 300, 110][G.timeIdx];
  const glow = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 150);
  glow.addColorStop(0, G.timeIdx === 3 ? "rgba(220,230,255,.85)" : "rgba(255,240,190,.95)");
  glow.addColorStop(1, "rgba(255,240,190,0)");
  ctx.fillStyle = glow; ctx.fillRect(sunX - 150, sunY - 150, 300, 300);
  ctx.fillStyle = G.timeIdx === 3 ? "#e8eefc" : "#fff3c4";
  ctx.beginPath(); ctx.arc(sunX, sunY, G.timeIdx === 3 ? 30 : 42, 0, Math.PI * 2); ctx.fill();
  if (G.timeIdx === 3) { // stars
    ctx.fillStyle = "rgba(255,255,255,.85)";
    for (let i = 0; i < 70; i++) {
      const x = (i * 173) % W, y = (i * 97) % 300;
      ctx.fillRect(x, y, i % 5 === 0 ? 3 : 2, i % 5 === 0 ? 3 : 2);
    }
  }
  // clouds (parallax drift)
  ctx.fillStyle = G.timeIdx === 3 ? "rgba(40,52,92,.8)" : "rgba(255,255,255,.88)";
  for (let i = 0; i < 6; i++) {
    const cx = ((i * 260 + G.t * (4 + i)) % (W + 240)) - 120, cy = 56 + (i % 3) * 44;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 74, 24, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 46, cy + 6, 52, 19, 0, 0, Math.PI * 2);
    ctx.ellipse(cx - 50, cy + 8, 46, 16, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // hills, two layers + pines
  for (const [col, base, amp, seed] of [[spot.hill, 392, 66, 3], [spot.hill2, 428, 44, 7]]) {
    ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(0, SURFACE);
    for (let x = 0; x <= W; x += 32) ctx.lineTo(x, base - Math.abs(Math.sin(x * 0.004 * seed + seed)) * amp);
    ctx.lineTo(W, SURFACE); ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = "rgba(18,52,40,.85)";
  for (let i = 0; i < 26; i++) {
    const x = 340 + i * 38 + (i % 3) * 9, y = 414 - Math.abs(Math.sin(x * 0.028 + 7)) * 30, s = 15 + (i % 4) * 5;
    ctx.beginPath(); ctx.moveTo(x, y - s * 1.7); ctx.lineTo(x - s * 0.55, y); ctx.lineTo(x + s * 0.55, y); ctx.closePath(); ctx.fill();
  }
  // water body: depth gradient, darker to the deep (right) and down
  g = ctx.createLinearGradient(0, SURFACE, 0, H);
  g.addColorStop(0, spot.water[0]); g.addColorStop(1, spot.water[1]);
  ctx.fillStyle = g; ctx.fillRect(0, SURFACE, W, H - SURFACE);
  g = ctx.createLinearGradient(330, 0, W, 0);
  g.addColorStop(0, "rgba(255,255,255,.10)"); g.addColorStop(0.55, "rgba(0,20,50,.05)"); g.addColorStop(1, "rgba(0,8,36,.42)");
  ctx.fillStyle = g; ctx.fillRect(330, SURFACE, W - 330, H - SURFACE);
  // light rays underwater
  ctx.save(); ctx.beginPath(); ctx.rect(330, SURFACE, W - 330, H - SURFACE); ctx.clip();
  ctx.fillStyle = "rgba(255,255,230,.07)";
  for (let i = 0; i < 7; i++) {
    const x = 420 + i * 130 + Math.sin(G.t * 0.4 + i) * 16;
    ctx.beginPath(); ctx.moveTo(x, SURFACE); ctx.lineTo(x + 44, SURFACE);
    ctx.lineTo(x + 130, H); ctx.lineTo(x + 40, H); ctx.closePath(); ctx.fill();
  }
  // seabed + rocks + weed
  ctx.fillStyle = "rgba(10,34,44,.55)";
  ctx.beginPath(); ctx.moveTo(330, H);
  for (let x = 330; x <= W; x += 40) ctx.lineTo(x, H - 26 - Math.abs(Math.sin(x * 0.011)) * 44 - (x - 330) * 0.02);
  ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(46,160,110,.65)"; ctx.lineWidth = 5; ctx.lineCap = "round";
  for (let i = 0; i < 22; i++) {
    const x = 370 + i * 42, sway = Math.sin(G.t * 1.3 + i * 1.7) * 9;
    ctx.beginPath(); ctx.moveTo(x, H - 18);
    ctx.quadraticCurveTo(x + sway, H - 58, x + sway * 1.8, H - 88 - (i % 3) * 18); ctx.stroke();
  }
  // ambient fish silhouettes per zone (the deep holds the big shadows)
  for (const f of G.ambient) {
    const sp = SPECIES[f.idx];
    ctx.globalAlpha = f.zone === 2 ? 0.5 : 0.66;
    drawFishShape(ctx, f.x, f.y, f.len, f.zone === 2 ? "#0c2c44" : sp.color, f.zone === 2 ? "#081e30" : sp.fin, f.dir, G.t * 6 + f.phase);
    ctx.globalAlpha = 1;
  }
  ctx.restore();
  // surface glitter + wave lines
  ctx.strokeStyle = "rgba(255,255,255,.5)"; ctx.lineWidth = 2.5;
  for (let i = 0; i < 16; i++) {
    const x = 350 + ((i * 97 + G.t * 26) % 900), y = SURFACE + 8 + (i % 4) * 13;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 34 + (i % 3) * 14, y); ctx.stroke();
  }
  ctx.fillStyle = "rgba(255,255,255,.75)"; ctx.fillRect(330, SURFACE - 2, W - 330, 3);
  // zone band labels on the water — the trade-off, readable at a glance
  const zoneCols = ["#7ef0a8", "#ffd94d", "#ff7a6b"];
  for (let z = 0; z < 3; z++) {
    const [x0, x1] = BANDS[z], cx = (x0 + x1) / 2;
    if (z > 0) { ctx.strokeStyle = "rgba(255,255,255,.28)"; ctx.setLineDash([7, 9]); ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(x0, SURFACE + 4); ctx.lineTo(x0, H - 8); ctx.stroke(); ctx.setLineDash([]); }
    const active = (G.mode === "charging" && G.aimZone === z) || (G.zone === z && ["flight", "waiting", "bite", "fight"].includes(G.mode));
    ctx.fillStyle = active ? "rgba(8,30,46,.78)" : "rgba(8,30,46,.42)";
    rr(ctx, cx - 104, SURFACE + 16, 208, 52, 12); ctx.fill();
    if (active) { ctx.strokeStyle = zoneCols[z]; ctx.lineWidth = 3; rr(ctx, cx - 104, SURFACE + 16, 208, 52, 12); ctx.stroke(); }
    shadowText(ctx, ZONES[z].name, cx, SURFACE + 40, 19, zoneCols[z], "center");
    text(ctx, ZONES[z].tag, cx, SURFACE + 60, 14, "#eaf6ff", "center", 700);
  }
}

function drawDockAngler(ctx, G) {
  // dock
  ctx.fillStyle = "#8a5c3c"; ctx.fillRect(0, SURFACE + 6, 336, 20);
  ctx.fillStyle = "#a4714a";
  for (let x = 6; x < 330; x += 46) ctx.fillRect(x, SURFACE + 6, 40, 20);
  ctx.fillStyle = "#6e452a";
  for (const x of [36, 150, 292]) ctx.fillRect(x, SURFACE + 24, 20, 130);
  ctx.fillStyle = "rgba(0,0,0,.16)"; ctx.fillRect(0, SURFACE + 26, 336, 8);
  // crate + bucket of fish
  ctx.fillStyle = "#b8834f"; rr(ctx, 26, SURFACE - 44, 58, 50, 5); ctx.fill();
  ctx.strokeStyle = "#8a5c3c"; ctx.lineWidth = 4; rr(ctx, 26, SURFACE - 44, 58, 50, 5); ctx.stroke();
  ctx.fillStyle = "#c8d4dc"; ctx.beginPath();
  ctx.moveTo(96, SURFACE - 38); ctx.lineTo(142, SURFACE - 38); ctx.lineTo(136, SURFACE + 6); ctx.lineTo(102, SURFACE + 6); ctx.closePath(); ctx.fill();
  if (G.caughtCount > 0) drawFishShape(ctx, 119, SURFACE - 42, 52, "#8fd0e8", "#5aa8c8", 1, G.t * 9);
  // lantern post
  ctx.fillStyle = "#5c4030"; ctx.fillRect(312, SURFACE - 150, 9, 156);
  const lg = ctx.createRadialGradient(316, SURFACE - 162, 4, 316, SURFACE - 162, 74);
  lg.addColorStop(0, "rgba(255,214,120,.95)"); lg.addColorStop(1, "rgba(255,214,120,0)");
  ctx.fillStyle = lg; ctx.fillRect(242, SURFACE - 236, 148, 148);
  ctx.fillStyle = "#ffd678"; rr(ctx, 304, SURFACE - 178, 25, 32, 6); ctx.fill();
  ctx.strokeStyle = "#5c4030"; ctx.lineWidth = 3; rr(ctx, 304, SURFACE - 178, 25, 32, 6); ctx.stroke();

  // ANGLER — the biggest figure on screen. Rod bends with tension / cast charge.
  const ax = 212, ay = SURFACE + 6;
  const bend = G.mode === "fight" ? G.fight.tension / 100 : G.mode === "charging" ? G.power * 0.7 : 0.12;
  const lean = bend * 14;
  ctx.fillStyle = "rgba(0,0,0,.22)";
  ctx.beginPath(); ctx.ellipse(ax + 6, ay + 4, 52, 10, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#33506e"; ctx.lineWidth = 17; ctx.lineCap = "round";   // legs
  ctx.beginPath(); ctx.moveTo(ax, ay - 74); ctx.lineTo(ax - 20, ay - 4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(ax + 6, ay - 74); ctx.lineTo(ax + 34, ay - 4); ctx.stroke();
  ctx.fillStyle = "#22303e";                                                // boots
  rr(ctx, ax - 36, ay - 12, 30, 12, 5); ctx.fill(); rr(ctx, ax + 22, ay - 12, 32, 12, 5); ctx.fill();
  ctx.fillStyle = "#e8573c";                                                // jacket
  rr(ctx, ax - 27 + lean * 0.4, ay - 152, 58, 86, 18); ctx.fill();
  ctx.fillStyle = "#ffd94d"; ctx.fillRect(ax - 27 + lean * 0.4, ay - 96, 58, 10);
  ctx.fillStyle = "#f2c49b";                                                // head
  ctx.beginPath(); ctx.arc(ax + 4 + lean, ay - 178, 27, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#2c6a8c";                                                // cap
  ctx.beginPath(); ctx.arc(ax + 4 + lean, ay - 186, 28, Math.PI, Math.PI * 2); ctx.fill();
  rr(ctx, ax + 16 + lean, ay - 192, 36, 9, 4); ctx.fill();
  ctx.fillStyle = "#10222e";                                                // eye + grin
  ctx.beginPath(); ctx.arc(ax + 18 + lean, ay - 176, 3.4, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#10222e"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(ax + 14 + lean, ay - 164, 9, 0.15, 1.5); ctx.stroke();
  // arms to rod grip
  const gripX = ax + 52 + lean, gripY = ay - 118;
  ctx.strokeStyle = "#e8573c"; ctx.lineWidth = 15;
  ctx.beginPath(); ctx.moveTo(ax + 22 + lean * 0.5, ay - 138); ctx.lineTo(gripX, gripY); ctx.stroke();
  ctx.strokeStyle = "#c8432c";
  ctx.beginPath(); ctx.moveTo(ax + 16 + lean * 0.5, ay - 122); ctx.lineTo(gripX - 14, gripY + 16); ctx.stroke();
  ctx.fillStyle = "#f2c49b";
  ctx.beginPath(); ctx.arc(gripX, gripY, 9, 0, Math.PI * 2); ctx.fill();
  // rod: quadratic curve, tip pulled down by bend
  const tipX = gripX + 196 - bend * 66, tipY = gripY - 128 + bend * 118;
  ctx.strokeStyle = "#4c3423"; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(gripX - 26, gripY + 22);
  ctx.quadraticCurveTo(gripX + 96, gripY - 108 + bend * 30, tipX, tipY); ctx.stroke();
  ctx.strokeStyle = "#7a5636"; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(gripX - 26, gripY + 22);
  ctx.quadraticCurveTo(gripX + 96, gripY - 108 + bend * 30, tipX, tipY); ctx.stroke();
  G.rodTip = { x: tipX, y: tipY };
  return G.rodTip;
}

function drawLineAndBobber(ctx, G) {
  const tip = G.rodTip;
  if (["idle", "charging"].includes(G.mode)) {
    // dangling lure beside the dock, bait colour shown
    const lx = tip.x + 6, ly = tip.y + 74 + Math.sin(G.t * 2.2) * 5;
    ctx.strokeStyle = "rgba(240,248,255,.85)"; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(tip.x, tip.y); ctx.lineTo(lx, ly); ctx.stroke();
    ctx.fillStyle = BAITS[G.baitIdx].color;
    ctx.beginPath(); ctx.arc(lx, ly + 6, 8, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#d8e4ec"; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(lx + 4, ly + 16, 7, 0.4, 2.6); ctx.stroke();
    return;
  }
  const b = G.bobber;
  ctx.strokeStyle = G.mode === "fight" && G.fight.tension > 78 ? "rgba(255,120,100,.95)" : "rgba(240,248,255,.9)";
  ctx.lineWidth = G.mode === "fight" ? 2.4 : 1.8;
  ctx.beginPath(); ctx.moveTo(tip.x, tip.y);
  const sag = G.mode === "fight" ? 6 : 42;
  ctx.quadraticCurveTo((tip.x + b.x) / 2, Math.min(tip.y, b.y) + sag, b.x, b.y);
  ctx.stroke();
  if (G.mode === "flight") {
    ctx.fillStyle = BAITS[G.baitIdx].color;
    ctx.beginPath(); ctx.arc(b.x, b.y, 8, 0, Math.PI * 2); ctx.fill();
    return;
  }
  // bobber
  const dip = G.mode === "bite" ? 12 : Math.sin(G.t * 3.4) * 3;
  ctx.fillStyle = "#e83c3c";
  ctx.beginPath(); ctx.arc(b.x, b.y + dip, 11, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.beginPath(); ctx.arc(b.x, b.y + dip, 11, 0, Math.PI); ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,.55)"; ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    const r = 18 + ((G.t * 26 + i * 15) % 42);
    ctx.globalAlpha = 0.55 - r / 130;
    ctx.beginPath(); ctx.ellipse(b.x, SURFACE + 4, r, r * 0.24, 0, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.globalAlpha = 1;
  if (G.mode === "bite") {
    shadowText(ctx, "!", b.x, b.y - 34 + Math.sin(G.t * 18) * 4, 54, "#ffd94d", "center");
    shadowText(ctx, "PRESS SPACE!", b.x, b.y - 78, 26, "#ffffff", "center");
  }
  if (G.mode === "fight" && G.fight) {
    // the hooked fish thrashes at the surface near the bobber
    const sp = G.fight.species;
    const fx = b.x - 26 - G.fight.progress * 120, fy = SURFACE + 34 + Math.sin(G.t * 11) * 9;
    drawFishShape(ctx, fx, fy, 74 + sp.fight * 9, sp.color, sp.fin, -1, G.t * 14);
    ctx.strokeStyle = "rgba(240,248,255,.8)"; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(b.x, b.y + dip); ctx.lineTo(fx + 30, fy - 8); ctx.stroke();
  }
}

function drawHud(ctx, G) {
  ctx.fillStyle = "rgba(7,26,40,.78)"; rr(ctx, 16, 14, 1248, 58, 16); ctx.fill();
  shadowText(ctx, "DEEPCAST", 36, 54, 34, "#ffffff");
  text(ctx, "cast far = rare + snap risk · near = safe", 252, 52, 16, "#bfe3f2", "left", 700);
  const items = [
    [`🪙 ${G.coins}`, "#ffd94d"], [`🎣 ${G.caughtCount} caught`, "#ffffff"],
    [`📖 ${G.journal.size}/24 species`, "#bfe3f2"], [`${TIMES[G.timeIdx]}`, "#ffe9b0"],
    [`${SPOTS[G.spotIdx].name}`, "#a8e6c8"],
  ];
  let x = 1264;
  for (let i = items.length - 1; i >= 0; i--) {
    ctx.font = "800 20px system-ui, sans-serif";
    const w = ctx.measureText(items[i][0]).width + 30;
    x -= w;
    ctx.fillStyle = "rgba(255,255,255,.10)"; rr(ctx, x, 25, w - 8, 36, 10); ctx.fill();
    text(ctx, items[i][0], x + (w - 8) / 2, 50, 20, items[i][1], "center");
  }
  // bait + spot selectors (bottom-left, clickable)
  ctx.fillStyle = "rgba(7,26,40,.78)"; rr(ctx, 16, 596, 356, 108, 16); ctx.fill();
  text(ctx, "BAIT  [Q/E]", 34, 624, 15, "#8fc3d8", "left", 800);
  ctx.fillStyle = BAITS[G.baitIdx].color;
  ctx.beginPath(); ctx.arc(48, 652, 11, 0, Math.PI * 2); ctx.fill();
  text(ctx, `${BAITS[G.baitIdx].name}${BAITS[G.baitIdx].cost ? ` · ${BAITS[G.baitIdx].cost}🪙/cast` : " · free"}`, 68, 660, 21, "#ffffff");
  text(ctx, "SPOT [1-6]   JOURNAL [J]   SHOP [B]", 34, 692, 14, "#8fc3d8", "left", 800);
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = i === G.spotIdx ? "#ffd94d" : "rgba(255,255,255,.22)";
    ctx.beginPath(); ctx.arc(238 + i * 20, 620, 6, 0, Math.PI * 2); ctx.fill();
  }
}

function drawMeter(ctx, G) {
  const x0 = 430, x1 = 1210, y = 636, h = 34;
  ctx.fillStyle = "rgba(7,26,40,.82)"; rr(ctx, x0 - 18, y - 52, x1 - x0 + 36, 104, 16); ctx.fill();
  shadowText(ctx, G.mode === "charging" ? "RELEASE IN THE ZONE YOU DARE" : "HOLD SPACE / MOUSE — RELEASE TO CAST", (x0 + x1) / 2, y - 20, 21, "#ffffff", "center");
  const segs = [[0, 0.38, "#2ea86a", "SAFE"], [0.38, 0.72, "#e8a83c", "MID"], [0.72, 1, "#e84c3c", "DEEP · SNAP RISK"]];
  for (const [a, b, col, label] of segs) {
    ctx.fillStyle = col; rr(ctx, x0 + a * (x1 - x0) + 2, y, (b - a) * (x1 - x0) - 4, h, 8); ctx.fill();
    shadowText(ctx, label, x0 + (a + b) / 2 * (x1 - x0), y + 24, 17, "#ffffff", "center");
  }
  if (G.mode === "charging" || G.mode === "idle") {
    const px = x0 + G.power * (x1 - x0);
    ctx.fillStyle = "#ffffff";
    ctx.beginPath(); ctx.moveTo(px, y - 12); ctx.lineTo(px - 11, y - 30); ctx.lineTo(px + 11, y - 30); ctx.closePath(); ctx.fill();
    ctx.fillRect(px - 3, y - 4, 6, h + 8);
  }
  if (G.castsDone < 2 && G.mode === "idle") {
    // onboarding ghost: pulsing arrow at the meter + the one decision that matters
    const bob = Math.sin(G.t * 5) * 7;
    ctx.fillStyle = "#ffd94d";
    ctx.beginPath();
    ctx.moveTo(1020, y - 96 + bob); ctx.lineTo(996, y - 132 + bob); ctx.lineTo(1044, y - 132 + bob);
    ctx.closePath(); ctx.fill();
    shadowText(ctx, "far = rare fish + snap risk · near = safe coins", 1020, y - 142 + bob, 20, "#ffd94d", "center");
  }
}

function drawFightBar(ctx, G) {
  const f = G.fight, x0 = 430, x1 = 1210, y = 636;
  ctx.fillStyle = "rgba(7,26,40,.85)"; rr(ctx, x0 - 18, y - 58, x1 - x0 + 36, 112, 16); ctx.fill();
  shadowText(ctx, `🎣 ${f.species.name.toUpperCase()} ON THE LINE — HOLD TO REEL, EASE OFF BEFORE IT SNAPS`, (x0 + x1) / 2, y - 26, 20, "#ffffff", "center");
  // tension bar with green sweet spot
  ctx.fillStyle = "#3c2c34"; rr(ctx, x0, y, x1 - x0, 26, 8); ctx.fill();
  ctx.fillStyle = "#2ea86a"; rr(ctx, x0 + 0.18 * (x1 - x0), y, 0.5 * (x1 - x0), 26, 8); ctx.fill();
  ctx.fillStyle = "#e8a83c"; rr(ctx, x0 + 0.68 * (x1 - x0), y, 0.2 * (x1 - x0), 26, 8); ctx.fill();
  ctx.fillStyle = "#e84c3c"; rr(ctx, x0 + 0.88 * (x1 - x0), y, 0.12 * (x1 - x0), 26, 8); ctx.fill();
  const tx = x0 + (f.tension / 100) * (x1 - x0);
  ctx.fillStyle = "#ffffff"; ctx.fillRect(tx - 4, y - 6, 8, 38);
  text(ctx, "LINE TENSION", x0, y + 46, 14, "#8fc3d8", "left", 800);
  // progress + slack
  ctx.fillStyle = "rgba(255,255,255,.16)"; rr(ctx, x0 + 150, y + 34, 380, 13, 6); ctx.fill();
  ctx.fillStyle = "#7ef0d4"; rr(ctx, x0 + 150, y + 34, 380 * Math.min(1, f.progress), 13, 6); ctx.fill();
  text(ctx, "LANDED", x0 + 540, y + 46, 14, "#7ef0d4", "left", 800);
  ctx.fillStyle = "rgba(255,255,255,.16)"; rr(ctx, x0 + 640, y + 20, 140, 10, 5); ctx.fill();
  ctx.fillStyle = "#ff9a8a"; rr(ctx, x0 + 640, y + 20, 140 * Math.min(1, f.slack / f.slackMax), 10, 5); ctx.fill();
  text(ctx, "SLACK = ESCAPE", x0 + 640, y + 46, 13, "#ffb0a0", "left", 800);
  if (f.surging > 0) shadowText(ctx, "IT SURGES — EASE OFF!", (x0 + x1) / 2, y - 62, 24, "#ff8a76", "center");
}

function drawCatchCard(ctx, G) {
  const c = G.catchInfo; if (!c) return;
  const pop = Math.min(1, G.catchT * 3.2), s = 0.8 + 0.2 * pop;
  ctx.save(); ctx.translate(640, 300); ctx.scale(s, s);
  ctx.fillStyle = "rgba(7,26,40,.92)"; rr(ctx, -300, -150, 600, 300, 24); ctx.fill();
  ctx.strokeStyle = "#ffd94d"; ctx.lineWidth = 4; rr(ctx, -300, -150, 600, 300, 24); ctx.stroke();
  shadowText(ctx, c.isNew ? "★ NEW SPECIES! ★" : "CAUGHT!", 0, -104, 34, "#ffd94d", "center");
  drawFishShape(ctx, 0, -18, 300, c.species.color, c.species.fin, 1, G.t * 7);
  shadowText(ctx, c.species.name, 0, 72, 36, "#ffffff", "center");
  text(ctx, `${c.kg.toFixed(2)} kg · ${ZONES[c.zone].name} · ${BAITS[G.baitIdx].name}`, 0, 106, 20, "#bfe3f2", "center", 700);
  shadowText(ctx, `+${c.coins} 🪙`, 0, 142, 30, "#ffd94d", "center");
  ctx.restore();
}

function drawOverlay(ctx, G) {
  ctx.fillStyle = "rgba(5,18,30,.72)"; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "rgba(9,34,52,.97)"; rr(ctx, 150, 66, 980, 588, 24); ctx.fill();
  ctx.strokeStyle = "#3fa8c8"; ctx.lineWidth = 3; rr(ctx, 150, 66, 980, 588, 24); ctx.stroke();
  if (G.overlay === "journal") {
    shadowText(ctx, `📖 CATCH JOURNAL — ${G.journal.size}/24 species · day worth ${G.dayWorth} 🪙`, 640, 122, 30, "#ffffff", "center");
    SPECIES.forEach((sp, i) => {
      const col = i % 4, row = Math.floor(i / 4);
      const x = 196 + col * 238, y = 158 + row * 76;
      const rec = G.journal.get(i);
      ctx.fillStyle = rec ? "rgba(255,255,255,.09)" : "rgba(255,255,255,.03)";
      rr(ctx, x, y, 222, 64, 12); ctx.fill();
      if (rec) {
        drawFishShape(ctx, x + 42, y + 32, 66, sp.color, sp.fin, 1, i);
        text(ctx, sp.name, x + 84, y + 28, 16, "#ffffff");
        text(ctx, `x${rec.count} · best ${rec.bestKg.toFixed(1)}kg · ${rec.coins}🪙`, x + 84, y + 50, 14, "#bfe3f2", "left", 700);
      } else {
        drawFishShape(ctx, x + 42, y + 32, 66, "#22384a", "#182a3a", 1, i);
        text(ctx, "???", x + 84, y + 28, 16, "#5c7a8c");
        text(ctx, `${ZONES[sp.zone].name} · ${sp.bait} bait`, x + 84, y + 50, 14, "#5c7a8c", "left", 700);
      }
    });
    text(ctx, "J / ESC to close · far casts find the missing deep species", 640, 636, 18, "#8fc3d8", "center", 700);
  } else if (G.overlay === "shop") {
    shadowText(ctx, `🛒 DOCKSIDE SHOP — you have ${G.coins} 🪙 · day worth ${G.dayWorth} 🪙`, 640, 122, 30, "#ffffff", "center");
    UPGRADES.forEach((u, i) => {
      const col = i % 3, row = Math.floor(i / 3);
      const x = 196 + col * 306, y = 152 + row * 104;
      const owned = G.owned.has(u.id), afford = G.coins >= u.cost;
      ctx.fillStyle = owned ? "rgba(46,168,106,.22)" : afford ? "rgba(255,255,255,.10)" : "rgba(255,255,255,.04)";
      rr(ctx, x, y, 290, 90, 14); ctx.fill();
      if (!owned && afford) { ctx.strokeStyle = "#ffd94d"; ctx.lineWidth = 2.5; rr(ctx, x, y, 290, 90, 14); ctx.stroke(); }
      text(ctx, `${i + 1}. ${u.name}`, x + 16, y + 32, 20, owned ? "#7ef0a8" : "#ffffff");
      text(ctx, u.desc, x + 16, y + 58, 16, "#bfe3f2", "left", 700);
      text(ctx, owned ? "OWNED ✓" : `${u.cost} 🪙`, x + 16, y + 80, 17, owned ? "#7ef0a8" : afford ? "#ffd94d" : "#8a9aa8");
    });
    text(ctx, "Press 1-9,0,-,= to buy · B / ESC to close · stronger line = dare the deep", 640, 636, 18, "#8fc3d8", "center", 700);
  }
}

export function render(ctx, G) {
  ctx.save();
  if (G.trauma > 0.01) {
    const s = G.trauma * G.trauma * 16;
    ctx.translate((Math.random() - 0.5) * s, (Math.random() - 0.5) * s);
  }
  drawScene(ctx, G);
  drawDockAngler(ctx, G);
  drawLineAndBobber(ctx, G);
  // particles (splash, sparkle, coin burst)
  for (const p of G.particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  drawHud(ctx, G);
  if (G.mode === "fight") drawFightBar(ctx, G);
  else if (["idle", "charging"].includes(G.mode)) drawMeter(ctx, G);
  else if (G.mode === "waiting") {
    ctx.fillStyle = "rgba(7,26,40,.8)"; rr(ctx, 430, 612, 780, 66, 16); ctx.fill();
    shadowText(ctx, `Waiting in ${ZONES[G.zone].name}… watch the bobber`, 820, 654, 24, "#ffffff", "center");
  }
  if (G.msgT > 0) shadowText(ctx, G.msg, 640, 140, 34, G.msgColor || "#ffffff", "center");
  for (const f of G.floats) shadowText(ctx, f.text, f.x, f.y, f.size, f.color, "center");
  if (G.mode === "caught") drawCatchCard(ctx, G);
  if (G.overlay !== "none") drawOverlay(ctx, G);
  ctx.restore();
}
