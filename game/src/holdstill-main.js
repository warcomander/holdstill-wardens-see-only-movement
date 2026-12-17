// HOLDSTILL — wardens see only movement. Freeze inside their vision
// cone or dash between sweeps, steal the prime sack, reach the gate
// before the noon bell. Keyboard + mouse, no network, canvas only.
import { DISTRICTS, CAPTAINS, heistLayout, mulberry } from "./districts-6-heists-30.js";
import { WARDEN_TYPES, SACKS_60, GADGETS_36 } from "./wardens-8-stalls-42-sacks-60-gadgets-36.js";
import { suspicionRate, playerInCone, motionLabel } from "./wardens-see-only-movement.js";
import { sweepForecast, grabOrWrapOffer, ghostGrade } from "./sweep-forecast-and-grab-or-wrap.js";
import { drawMarketFloor, drawStall, drawProps, drawFigure, drawCone, roundRect }
  from "./market-props-and-big-characters.js";
import { lightExposure, floorNoise, alertState, drawLightAndFloors }
  from "./light-shadow-and-noisy-floors.js";

const W = 1280, H = 720;
const FIELD = { x: 12, y: 76, w: 856, h: 632 };
const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const keys = new Set();
let mouse = { x: 400, y: 400 };

const S = {
  heist: 17, tick: 0, banked: 4820, lives: 3, caught: 0, peakAlarm: 0,
  alarm: 0, smoke: 0, coins: 5, smokes: 2, message: "", offer: null,
  won: false, grade: "", shot: 0,
};
let layout, player, guards, sacks;

function startHeist(index) {
  S.heist = ((index % 30) + 30) % 30;
  layout = heistLayout(S.heist);
  player = { x: layout.start.x, y: layout.start.y, speed: 0, angle: -Math.PI / 2,
    carrying: null, frozenInCone: false };
  const rnd = mulberry(777 + S.heist * 131);
  guards = [];
  const lanes = [246, 388, 530, 120, 246, 388, 530];
  for (let i = 0; i < layout.guardCount; i++) {
    const isCaptain = layout.captain && i === 0;
    const type = isCaptain ? WARDEN_TYPES[7] : WARDEN_TYPES[(S.heist + i * 2) % 7];
    const laneY = lanes[i % lanes.length];
    const x0 = 110 + rnd() * 220, x1 = 560 + rnd() * 240;
    guards.push({
      x: i % 2 ? x1 : x0, y: laneY, angle: i % 2 ? Math.PI : 0, nextAngle: 0,
      type, label: isCaptain ? layout.captain.name : type.name,
      suspicion: 0, pauseLeft: 0, legLeft: 3 + rnd() * 3,
      waypoints: [{ x: x0, y: laneY }, { x: x1, y: laneY }], wp: i % 2 ? 0 : 1,
      investigate: null, lookAngle: null,
    });
  }
  sacks = [];
  for (let i = 0; i < 4; i++) {
    const sack = SACKS_60[(S.heist * 4 + i * 13) % 60];
    sacks.push({ ...sack, x: 150 + rnd() * 620, y: [258, 400, 542, 660][i % 4], taken: false, prime: false });
  }
  const primeSack = SACKS_60[(S.heist * 7 + 3) % 60];
  sacks.push({ ...primeSack, name: layout.district.prime, value: 900 + S.heist * 12,
    x: layout.prime.x, y: layout.prime.y, taken: false, prime: true });
  S.alarm = 0; S.offer = null; S.won = false; S.smoke = 0;
  S.bell = layout.bellSeconds;
  S.message = `Steal the ${layout.district.prime}. Freeze in cones — move and they see you.`;
}

function step(dt) {
  S.tick += dt;
  if (S.won) return;
  S.bell = Math.max(0, S.bell - dt);
  S.smoke = Math.max(0, S.smoke - dt);
  movePlayer(dt);
  for (const g of guards) moveGuard(g, dt);
  updateDetection(dt);
  checkSacksAndExit();
}

function movePlayer(dt) {
  let dx = 0, dy = 0;
  if (keys.has("a") || keys.has("arrowleft")) dx -= 1;
  if (keys.has("d") || keys.has("arrowright")) dx += 1;
  if (keys.has("w") || keys.has("arrowup")) dy -= 1;
  if (keys.has("s") || keys.has("arrowdown")) dy += 1;
  const dash = keys.has("shift"), creep = keys.has("c");
  const base = creep ? 48 : dash ? 268 : 148;
  const carrySlow = player.carrying ? 0.82 : 1;
  if (dx || dy) {
    const len = Math.hypot(dx, dy);
    player.speed = base * carrySlow;
    player.angle = Math.atan2(dy, dx);
    const nx = player.x + (dx / len) * player.speed * dt;
    const ny = player.y + (dy / len) * player.speed * dt;
    if (!hitsStall(nx, player.y)) player.x = clamp(nx, FIELD.x + 24, FIELD.x + FIELD.w - 24);
    if (!hitsStall(player.x, ny)) player.y = clamp(ny, FIELD.y + 30, FIELD.y + FIELD.h - 24);
  } else player.speed = 0;
}
function hitsStall(x, y) {
  return layout.stalls.some(s => x > s.x - 14 && x < s.x + s.w + 14 && y > s.y - 6 && y < s.y + s.h + 14);
}

function moveGuard(g, dt) {
  if (g.investigate) {
    const dx = g.investigate.x - g.x, dy = g.investigate.y - g.y;
    const dist = Math.hypot(dx, dy);
    g.angle = turnToward(g.angle, Math.atan2(dy, dx), dt * 3.2);
    if (dist > 46) { g.x += Math.cos(g.angle) * g.type.speed * 1.25 * dt; g.y += Math.sin(g.angle) * g.type.speed * 1.25 * dt; }
    else { g.investigate.t -= dt; if (g.investigate.t <= 0) g.investigate = null; }
    return;
  }
  if (g.pauseLeft > 0) { // sweep: turn the cone slowly at lane ends
    g.pauseLeft -= dt;
    g.angle = turnToward(g.angle, g.lookAngle, dt * 1.5);
    if (g.pauseLeft <= 0) g.legLeft = 4 + Math.random() * 2;
    return;
  }
  const target = g.waypoints[g.wp];
  const dx = target.x - g.x, dy = target.y - g.y, dist = Math.hypot(dx, dy);
  g.nextAngle = Math.atan2(dy, dx);
  g.legLeft = Math.max(0, dist / g.type.speed);
  g.angle = turnToward(g.angle, g.nextAngle, dt * 2.6);
  g.x += Math.cos(g.nextAngle) * g.type.speed * dt;
  g.y += Math.sin(g.nextAngle) * g.type.speed * dt;
  if (dist < 14) {
    g.wp = 1 - g.wp;
    g.pauseLeft = 1.6 + Math.random() * 1.2;
    g.lookAngle = g.nextAngle + (Math.random() > 0.5 ? 1.15 : -1.15);
  }
}
function turnToward(a, b, maxStep) {
  let d = b - a;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return a + Math.max(-maxStep, Math.min(maxStep, d));
}

function updateDetection(dt) {
  let worst = 0; player.frozenInCone = false;
  const exposure = lightExposure(player).mult * floorNoise(player).mult;
  for (const g of guards) {
    let rate = suspicionRate(g, player, layout.stalls, S.smoke);
    if (rate > 0) rate *= exposure; // shade hides, sun and crockery betray
    g.suspicion = clamp(g.suspicion + rate * dt, 0, 100);
    worst = Math.max(worst, g.suspicion);
    if (playerInCone(g, player, layout.stalls).seen && player.speed < 4) player.frozenInCone = true;
    if (g.suspicion >= 100) return caughtBy(g);
  }
  S.alarm = worst;
  S.peakAlarm = Math.max(S.peakAlarm, worst);
}

function caughtBy(g) {
  S.caught++; S.lives--;
  S.message = `${g.label} saw you move! Alarm ${Math.round(S.alarm)} — back to the gate, sack dropped.`;
  player.x = layout.start.x; player.y = layout.start.y; player.carrying = null;
  for (const guard of guards) guard.suspicion = 0;
  S.alarm = 0;
  if (S.lives <= 0) { S.lives = 3; S.banked = Math.max(0, S.banked - 400); S.message += " Lives restored, -$400."; }
}

function checkSacksAndExit() {
  const near = sacks.find(s => !s.taken && Math.hypot(s.x - player.x, s.y - player.y) < 44);
  if (near && near.prime && !S.offer && !player.carrying) {
    S.offer = { sack: near, ...grabOrWrapOffer(near) };
  }
  if (!near && S.offer) S.offer = null;
  const e = layout.exit;
  if (player.carrying && player.x > e.x - 10 && player.y < e.y + e.h + 16) {
    S.banked += player.carrying.value;
    S.won = true;
    S.grade = ghostGrade(S.caught, S.peakAlarm, S.bell);
    S.message = `Out unseen with the ${player.carrying.name} +${player.carrying.value}. Grade ${S.grade}. Press N for heist ${S.heist + 2}/30.`;
    player.carrying = null;
  }
}

function answerOffer(grab) {
  if (!S.offer) return;
  const sack = S.offer.sack;
  sack.taken = true;
  player.carrying = { name: sack.name, value: grab ? sack.value : Math.round(sack.value * 0.6) };
  if (grab) for (const g of guards) g.suspicion = Math.min(88, g.suspicion + 34);
  S.message = grab ? `GRABBED! Dash for the gate — cones see every step.`
    : `Wrapped slow and silent. Walk it out between sweeps.`;
  S.offer = null;
}

function throwCoin(x, y) {
  if (S.coins <= 0) return;
  S.coins--;
  for (const g of guards)
    if (Math.hypot(g.x - x, g.y - y) < 330) g.investigate = { x, y, t: 2.4 };
  S.message = "Coin rings on the stones — wardens turn to the sound.";
}

addEventListener("keydown", e => {
  const k = e.key.toLowerCase();
  keys.add(k);
  if (k === "1") answerOffer(true);
  if (k === "2") answerOffer(false);
  if (k === "e") {
    const near = sacks.find(s => !s.taken && !s.prime && Math.hypot(s.x - player.x, s.y - player.y) < 46);
    if (near) { near.taken = true; S.banked += near.value; S.message = `Pocketed ${near.name} +${near.value}.`; }
  }
  if (k === " ") { e.preventDefault(); throwCoin(mouse.x, mouse.y); }
  if (k === "q" && S.smokes > 0) { S.smokes--; S.smoke = 3; S.message = "Smoke cake! Cones break for 3 seconds — move now."; }
  if (k === "n") startHeist(S.heist + 1);
  if (k === "r") startHeist(S.heist);
});
addEventListener("keyup", e => keys.delete(e.key.toLowerCase()));
canvas.addEventListener("mousemove", e => {
  const r = canvas.getBoundingClientRect();
  mouse = { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height };
});
canvas.addEventListener("click", () => throwCoin(mouse.x, mouse.y));

// ---------- drawing ----------
function draw() {
  ctx.fillStyle = "#17324a"; ctx.fillRect(0, 0, W, H);
  drawHeader();
  drawMarketFloor(ctx, layout.district, FIELD);
  drawLightAndFloors(ctx);
  for (const g of guards) drawCone(ctx, g, g.suspicion > 45);
  if (S.smoke > 0) drawSmoke();
  drawExit();
  for (const s of sacks) if (!s.taken) drawSack(s);
  for (const stall of layout.stalls) drawStall(ctx, stall);
  drawProps(ctx, layout.district, FIELD, S.tick);
  for (const g of guards) {
    drawFigure(ctx, g.x, g.y, { coat: g.type.coat, hat: g.type.hat, angle: g.angle,
      spear: true, tick: S.tick, label: g.label,
      alert: g.suspicion > 70 ? "!" : g.suspicion > 28 ? "?" : "" });
    if (g.suspicion > 4) drawSuspicion(g);
  }
  drawFigure(ctx, player.x, player.y, { coat: "#117a65", hat: "#0e6655", angle: player.angle,
    frozen: player.frozenInCone, carrying: !!player.carrying, tick: S.tick,
    label: player.frozenInCone ? "YOU · STATUE" : "YOU" });
  drawBanner();
  drawPanel();
}

function drawHeader() {
  ctx.textAlign = "left";
  ctx.fillStyle = "#f7dc6f"; ctx.font = "bold 34px system-ui";
  ctx.fillText("HOLDSTILL", 16, 38);
  ctx.fillStyle = "#fdfefe"; ctx.font = "bold 15px system-ui";
  ctx.fillText(`wardens see only movement · you are ${lightExposure(player).label} on ${floorNoise(player).label}`, 16, 60);
  ctx.font = "bold 24px system-ui";
  ctx.fillText(`HEIST ${S.heist + 1}/30 · ${layout.district.name}`, 430, 34);
  ctx.font = "bold 15px system-ui"; ctx.fillStyle = "#aed6f1";
  ctx.fillText(layout.captain ? `${layout.captain.name} patrols this plaza` : "steal the prime sack, reach the gate", 430, 58);
  ctx.fillStyle = "#82e0aa"; ctx.font = "bold 24px system-ui";
  ctx.fillText(`BANKED $${S.banked}`, 790, 34);
  ctx.fillStyle = "#fdfefe"; ctx.font = "bold 15px system-ui";
  ctx.fillText(`noon bell ${Math.floor(S.bell / 60)}:${String(Math.floor(S.bell % 60)).padStart(2, "0")} · lives ${S.lives}`, 790, 58);
  // Alarm meter: fills only while you move inside a cone.
  ctx.fillStyle = "#fdfefe"; roundRect(ctx, 1030, 12, 234, 52, 10); ctx.fill();
  ctx.fillStyle = "#17324a"; ctx.font = "bold 14px system-ui";
  ctx.fillText("ALARM · movement seen", 1042, 32);
  ctx.fillStyle = "#e5e8e8"; roundRect(ctx, 1042, 40, 210, 14, 7); ctx.fill();
  ctx.fillStyle = S.alarm > 70 ? "#c0392b" : S.alarm > 35 ? "#e67e22" : "#229954";
  if (S.alarm > 1) { roundRect(ctx, 1042, 40, 210 * S.alarm / 100, 14, 7); ctx.fill(); }
  ctx.fillStyle = "#c0392b"; ctx.textAlign = "right"; ctx.fillText(`${Math.round(S.alarm)}%`, 1252, 32); ctx.textAlign = "left";
}

function drawExit() {
  const e = layout.exit;
  ctx.fillStyle = "#1e8449"; roundRect(ctx, e.x, e.y, e.w, e.h, 10); ctx.fill();
  ctx.strokeStyle = "#f7dc6f"; ctx.lineWidth = 3; roundRect(ctx, e.x, e.y, e.w, e.h, 10); ctx.stroke();
  ctx.fillStyle = "#fdfefe"; ctx.textAlign = "center";
  ctx.font = "bold 24px system-ui"; ctx.fillText("GATE", e.x + e.w / 2, e.y + 27);
  ctx.font = "bold 12px system-ui"; ctx.fillText("reach unseen", e.x + e.w / 2, e.y + 45);
}

function drawSack(s) {
  ctx.fillStyle = "rgba(60,35,5,.3)";
  ctx.beginPath(); ctx.ellipse(s.x, s.y + 18, 24, 7, 0, 0, 7); ctx.fill();
  ctx.fillStyle = s.prime ? "#b7950b" : "#935116";
  ctx.beginPath(); ctx.ellipse(s.x, s.y, s.prime ? 24 : 18, s.prime ? 27 : 20, 0, 0, 7); ctx.fill();
  ctx.fillStyle = "#f7dc6f"; ctx.beginPath(); ctx.ellipse(s.x, s.y - 12, 13, 7, 0, 0, 7); ctx.fill();
  if (s.prime) { // crown mark: the one sack the heist is about
    ctx.fillStyle = "#f39c12";
    ctx.beginPath();
    ctx.moveTo(s.x - 14, s.y - 30); ctx.lineTo(s.x - 14, s.y - 44); ctx.lineTo(s.x - 5, s.y - 34);
    ctx.lineTo(s.x, s.y - 48); ctx.lineTo(s.x + 5, s.y - 34); ctx.lineTo(s.x + 14, s.y - 44);
    ctx.lineTo(s.x + 14, s.y - 30); ctx.closePath(); ctx.fill();
  }
  ctx.font = "bold 13px system-ui"; ctx.textAlign = "center";
  const label = `${s.name.toUpperCase()} $${s.value}`;
  const w = ctx.measureText(label).width + 14;
  ctx.fillStyle = "rgba(20,30,45,.88)"; roundRect(ctx, s.x - w / 2, s.y + 24, w, 20, 9); ctx.fill();
  ctx.fillStyle = s.prime ? "#f7dc6f" : "#fdfefe"; ctx.fillText(label, s.x, s.y + 38);
}

function drawSuspicion(g) {
  ctx.fillStyle = "rgba(20,30,45,.8)"; roundRect(ctx, g.x - 26, g.y - 52, 52, 9, 4); ctx.fill();
  ctx.fillStyle = g.suspicion > 70 ? "#e74c3c" : "#f39c12";
  roundRect(ctx, g.x - 25, g.y - 51, 50 * g.suspicion / 100, 7, 3); ctx.fill();
}

function drawSmoke() {
  ctx.fillStyle = "rgba(245,245,245,.55)";
  for (let i = 0; i < 14; i++) {
    const a = i * 2.4 + S.tick, r = 30 + (i % 5) * 26;
    ctx.beginPath();
    ctx.ellipse(player.x + Math.cos(a) * r, player.y + Math.sin(a) * r * 0.6, 44, 26, 0, 0, 7);
    ctx.fill();
  }
  ctx.fillStyle = "#17324a"; ctx.font = "bold 16px system-ui"; ctx.textAlign = "center";
  ctx.fillText(`SMOKE ${S.smoke.toFixed(1)}s — cones broken`, player.x, player.y - 56);
}

function drawBanner() {
  ctx.fillStyle = "rgba(23,50,74,.94)"; roundRect(ctx, 92, 656, 700, 40, 12); ctx.fill();
  ctx.fillStyle = "#fdfefe"; ctx.font = "bold 18px system-ui"; ctx.textAlign = "center";
  ctx.fillText(S.message, 442, 682, 680);
  ctx.fillStyle = "rgba(255,250,235,.95)"; roundRect(ctx, 24, 84, 470, 26, 8); ctx.fill();
  ctx.fillStyle = "#17324a"; ctx.font = "bold 14px system-ui"; ctx.textAlign = "left";
  ctx.fillText("WASD move · SHIFT dash · C creep · E pocket · SPACE coin · Q smoke", 36, 102);
}

function drawPanel() {
  const x = 880, w = 388;
  ctx.fillStyle = "#fdf6e3"; roundRect(ctx, x, 76, w, 632, 14); ctx.fill();
  ctx.textAlign = "left";
  let y = 76;
  if (S.offer) {
    ctx.fillStyle = "#f9e79f"; roundRect(ctx, x + 10, y + 10, w - 20, 138, 12); ctx.fill();
    ctx.strokeStyle = "#b7950b"; ctx.lineWidth = 3; roundRect(ctx, x + 10, y + 10, w - 20, 138, 12); ctx.stroke();
    ctx.fillStyle = "#17324a"; ctx.font = "bold 26px system-ui";
    ctx.fillText("YOUR CALL", x + 24, y + 44);
    ctx.fillStyle = "#7d3c98"; ctx.font = "bold 19px system-ui";
    ctx.fillText(S.offer.title, x + 24, y + 70);
    ctx.fillStyle = "#f5cba7"; roundRect(ctx, x + 20, y + 80, w - 40, 30, 8); ctx.fill();
    ctx.fillStyle = "#17324a"; ctx.font = "bold 17px system-ui";
    ctx.fillText(S.offer.grab.label, x + 30, y + 101);
    ctx.fillStyle = "#abebc6"; roundRect(ctx, x + 20, y + 114, w - 40, 30, 8); ctx.fill();
    ctx.fillStyle = "#17324a"; ctx.fillText(S.offer.wrap.label, x + 30, y + 135);
    y += 156;
  } else {
    ctx.fillStyle = "#17324a"; ctx.font = "bold 24px system-ui";
    ctx.fillText(player.carrying ? "CARRYING THE SACK" : "FREEZE OR DASH?", x + 20, y + 40);
    ctx.font = "bold 16px system-ui"; ctx.fillStyle = "#7d6608";
    ctx.fillText(motionLabel(player, player.frozenInCone), x + 20, y + 66);
    ctx.fillStyle = "#17324a"; ctx.font = "15px system-ui";
    ctx.fillText("Still = statue, unseen even in a cone.", x + 20, y + 90);
    ctx.fillText("Moving in a cone fills the alarm.", x + 20, y + 112);
    y += 124;
  }
  ctx.fillStyle = "#17324a"; ctx.font = "bold 19px system-ui";
  ctx.fillText("SWEEP FORECAST", x + 20, y + 30);
  ctx.font = "bold 15px system-ui"; ctx.fillStyle = "#935116";
  wrapText(sweepForecast(guards, player, layout.stalls), x + 20, y + 54, w - 36, 20);
  y += 92;
  ctx.fillStyle = "#17324a"; ctx.font = "bold 19px system-ui";
  ctx.fillText("WARDEN INTENT", x + 20, y + 26);
  ctx.font = "bold 15px system-ui";
  guards.slice(0, 6).forEach((g, i) => {
    const state = g.investigate ? "INVESTIGATE coin" : g.pauseLeft > 0 ? "SWEEPING lane" : "PATROL";
    ctx.fillStyle = g.suspicion > 45 ? "#c0392b" : "#17324a";
    ctx.fillText(`${g.label}: ${state} ${Math.round(g.suspicion)}%`, x + 20, y + 52 + i * 23);
  });
  y += 52 + Math.min(6, guards.length) * 23 + 8;
  ctx.fillStyle = "#17324a"; roundRect(ctx, x + 12, y, w - 24, 118, 12); ctx.fill();
  ctx.fillStyle = "#f7dc6f"; ctx.font = "bold 19px system-ui";
  ctx.fillText("30 HEISTS · 8 WARDEN TYPES", x + 26, y + 30);
  ctx.fillText("42 STALLS · 60 SPICE SACKS", x + 26, y + 56);
  ctx.font = "bold 17px system-ui"; ctx.fillText("36 GADGETS · 6 DISTRICTS · 5 CAPTAINS", x + 26, y + 82);
  ctx.fillStyle = "#fdfefe"; ctx.font = "bold 14px system-ui";
  ctx.fillText(`Coins ${S.coins} · Smoke ${S.smokes} · Gadget 1/36 ${GADGETS_36[0].name}`, x + 26, y + 104);
}

function wrapText(text, x, y, maxW, lh) {
  const words = text.split(" "); let lineText = "", yy = y;
  for (const word of words) {
    if (ctx.measureText(lineText + word).width > maxW) { ctx.fillText(lineText, x, yy); yy += lh; lineText = ""; }
    lineText += word + " ";
  }
  ctx.fillText(lineText, x, yy);
}
function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }


function stageCast(positions) {
  positions.forEach(([x, y, angle, suspicion], i) => {
    if (!guards[i]) return;
    guards[i].x = x; guards[i].y = y; guards[i].angle = angle; guards[i].suspicion = suspicion;
  });
  const spots = [[150, 660], [760, 660], [150, 116], [430, 660]];
  sacks.filter(k => !k.prime).forEach((k, i) => { k.x = spots[i][0]; k.y = spots[i][1]; });
}

// Deterministic screenshot scenes: real game state, staged for the camera.
function setupShot(n) {
  S.shot = n;
  if (n === 1) { // cover: dash crisis + YOUR CALL in Brass Bazaar
    startHeist(17);
    const prime = sacks.find(s => s.prime);
    player.x = 560; player.y = 258; player.speed = 268; player.angle = -0.5;
    stageCast([[350, 258, 0.05, 82], [180, 400, 0.3, 46], [680, 542, -2.5, 22],
      [760, 258, 3.0, 12], [220, 542, -0.4, 0], [470, 116, 2.9, 0]]);
    S.alarm = 82; S.offer = { sack: prime, ...grabOrWrapOffer(prime) };
    S.message = "Alarm 82%! Freeze like a statue, or dash for the gate?";
  } else if (n === 2) { // frozen statue inside a cone, Spice Rows
    startHeist(2);
    stageCast([[250, 400, 0, 38], [660, 258, 2.8, 12], [180, 116, 0.4, 0],
      [700, 542, -2.7, 0], [240, 660, -0.5, 0]]);
    player.x = 408; player.y = 400; player.speed = 0; player.frozenInCone = true;
    S.alarm = 38;
    S.message = "Frozen inside the cone: a statue. Suspicion drains while you hold still.";
  } else if (n === 3) { // smoke break in Fish Harbor
    startHeist(8);
    player.x = 430; player.y = 542; player.speed = 148; player.angle = -0.4;
    player.carrying = { name: layout.district.prime, value: 996 };
    S.smoke = 2.4; S.alarm = 57;
    stageCast([[250, 400, 0.2, 57], [680, 542, -2.6, 31], [180, 258, 0.2, 10],
      [740, 116, 3.0, 0], [220, 660, -0.4, 0], [480, 258, 2.8, 18]]);
    S.message = "Smoke cake breaks every cone for 3s — carry the Pearl Salt Crown out!";
  } else if (n === 4) { // Captain's Plaza finale
    startHeist(29);
    player.x = 640; player.y = 258; player.speed = 0; player.frozenInCone = true;
    player.carrying = { name: layout.district.prime, value: 1248 };
    stageCast([[430, 258, -0.15, 64], [760, 400, 3.0, 28], [180, 400, 0.3, 10],
      [240, 116, 0.5, 0], [700, 660, -2.8, 0], [300, 542, -0.3, 16], [520, 542, 2.9, 0]]);
    S.alarm = 64; S.bell = 74;
    S.message = "CAPTAIN NOON tests statues. Hold still… then dash to the GATE.";
  }
}

const params = new URLSearchParams(location.search);
startHeist(17);
if (params.has("shot")) setupShot(Number(params.get("shot")));
window.__holdstill = { S, startHeist, answerOffer, throwCoin,
  get player() { return player; }, get guards() { return guards; }, get sacks() { return sacks; } };

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!S.shot) step(dt);
  draw();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
