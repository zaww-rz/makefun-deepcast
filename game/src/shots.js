// Deterministic screenshot scenes (?shot=cover|fight|journal|shop&seed=7).
// Real renders of the game's own code, frozen at the moment that proves the twist.
import { SPECIES } from "./data.js";
import { makeFight } from "./world.js";
import { SURFACE, ZONE_X } from "./render.js";

function seedJournal(G, n) {
  for (let i = 0; i < n; i++) {
    const sp = SPECIES[i];
    G.journal.set(i, { count: 1 + (i % 4), bestKg: (sp.kg[0] + sp.kg[1]) / 2, coins: 40 + i * 23 });
  }
  G.caughtCount = 17; G.dayWorth = 1240; G.coins = 386;
}

export function applyShot(G, shot, fx) {
  if (!shot) return;
  G.castsDone = 9;
  if (shot === "cover") {
    // The decision itself: meter pushed into the red DEEP zone, zones labelled,
    // a giant silhouette waiting out there, safe shallows behind.
    G.mode = "charging"; G.power = 0.86; G.aimZone = 2; G.zone = 2;
    G.baitIdx = 6; G.timeIdx = 1; G.spotIdx = 0;
    seedJournal(G, 9);
    fx.say("THE DEEP — rare fish, snap risk!", "#ff9a8a", 99);
  } else if (shot === "fight") {
    // A Violet Marlin from the deep, tension in the amber, splash frozen mid-thrash.
    G.mode = "fight"; G.zone = 2; G.baitIdx = 4; G.timeIdx = 2; G.spotIdx = 1;
    const marlin = SPECIES.find((s) => s.name === "Violet Marlin");
    G.pending = { idx: SPECIES.indexOf(marlin), species: marlin, kg: 11.4, coins: 1482 };
    G.fight = makeFight(marlin, 2, G.owned);
    G.fight.tension = 74; G.fight.progress = 0.46; G.fight.surging = 0.4; G.fight.slack = 0.5;
    G.bobber = { x: ZONE_X[2] - 60, y: SURFACE };
    seedJournal(G, 12);
    fx.burst(G.bobber.x - 80, SURFACE, 40, ["#ffffff", "#ffd94d", "#bfe9f7"], 300, 5);
    fx.floatText("11.4 kg!", G.bobber.x - 90, SURFACE - 90, "#ffd94d", 34);
  } else if (shot === "journal") {
    G.mode = "idle"; G.overlay = "journal"; G.timeIdx = 3; G.spotIdx = 3; G.baitIdx = 6;
    seedJournal(G, 17);
  } else if (shot === "shop") {
    G.mode = "idle"; G.overlay = "shop"; G.timeIdx = 0; G.spotIdx = 4; G.baitIdx = 3;
    seedJournal(G, 14);
    G.owned = new Set(["line1", "reel1", "rod1", "charm1"]);
    G.coins = 512;
  }
}
