// Supporting detail is mandatory: a market is stalls, awnings, spice
// piles, sacks, crates, barrels, rugs, carts and lantern strings —
// never an empty floor. Characters are drawn big enough to read shrunk.
import { STALLS_42 } from "./wardens-8-stalls-42-sacks-60-gadgets-36.js";

export function drawMarketFloor(ctx, district, field) {
  ctx.fillStyle = district.floor;
  ctx.fillRect(field.x, field.y, field.w, field.h);
  ctx.strokeStyle = district.tile;
  ctx.lineWidth = 2;
  for (let x = field.x; x < field.x + field.w; x += 54) line(ctx, x, field.y, x, field.y + field.h);
  for (let y = field.y; y < field.y + field.h; y += 54) line(ctx, field.x, y, field.x + field.w, y);
  // Woven rugs in the lanes: the quiet, safe-looking ground.
  ctx.fillStyle = district.rug;
  for (const [rx, ry] of [[120, 250], [430, 392], [180, 534], [560, 250], [640, 534]]) {
    ctx.globalAlpha = 0.32; ctx.fillRect(rx, ry, 150, 34); ctx.globalAlpha = 1;
    ctx.strokeStyle = "#f7dc6f"; ctx.strokeRect(rx + 5, ry + 5, 140, 24);
  }
}

export function drawStall(ctx, stall) {
  const { x, y, w, h } = stall;
  ctx.fillStyle = "rgba(90,50,10,.28)"; ctx.fillRect(x + 6, y + h - 4, w, 12);
  ctx.fillStyle = "#8b5a2b"; ctx.fillRect(x, y + 26, w, h - 26); // counter
  ctx.fillStyle = "#a9713a"; ctx.fillRect(x, y + 26, w, 10);
  // Goods on the counter: sacks, jars and spice mounds in a row.
  const goods = ["#e67e22", "#c0392b", "#f1c40f", "#229954", "#7d3c98", "#d35400"];
  for (let i = 0; i < 5; i++) {
    const gx = x + 14 + i * ((w - 24) / 5);
    ctx.fillStyle = goods[(i + stall.stallKind) % goods.length];
    ctx.beginPath(); ctx.moveTo(gx - 11, y + 44); ctx.lineTo(gx, y + 24); ctx.lineTo(gx + 11, y + 44); ctx.fill();
    ctx.fillStyle = "#6e4518"; ctx.fillRect(gx - 12, y + 44, 24, 14);
  }
  // Striped awning on two poles — the cover you hide behind.
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = i % 2 ? "#fdf6e3" : stall.awning;
    ctx.beginPath();
    ctx.moveTo(x - 6 + i * (w + 12) / 6, y + 26);
    ctx.lineTo(x + 6 + i * (w + 12) / 6, y);
    ctx.lineTo(x + 6 + (i + 1) * (w + 12) / 6, y);
    ctx.lineTo(x - 6 + (i + 1) * (w + 12) / 6, y + 26);
    ctx.fill();
  }
  ctx.fillStyle = "#5d4037";
  ctx.fillRect(x - 4, y + 20, 6, h - 16); ctx.fillRect(x + w - 2, y + 20, 6, h - 16);
  ctx.font = "bold 11px system-ui"; ctx.textAlign = "center";
  const nm = STALLS_42[stall.stallKind].name.toUpperCase();
  ctx.fillStyle = "rgba(40,24,8,.78)";
  roundRect(ctx, x + w / 2 - ctx.measureText(nm).width / 2 - 6, y + h - 18, ctx.measureText(nm).width + 12, 16, 7); ctx.fill();
  ctx.fillStyle = "#fdf6e3";
  ctx.fillText(nm, x + w / 2, y + h - 6);
}

export function drawProps(ctx, district, field, tick) {
  // Lantern strings across the top lane.
  for (let s = 0; s < 1; s++) {
    const y = field.y + 34 + s * 8;
    ctx.strokeStyle = "rgba(93,64,55,.7)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(field.x + 8, y);
    ctx.quadraticCurveTo(field.x + field.w / 2, y + 34, field.x + field.w - 8, y); ctx.stroke();
    for (let i = 0; i < 9; i++) {
      const t = i / 8, lx = field.x + 40 + t * (field.w - 80);
      const ly = y + Math.sin(t * Math.PI) * 26 + 6;
      ctx.fillStyle = ["#e74c3c", "#f39c12", "#16a085", "#8e44ad"][i % 4];
      ctx.beginPath(); ctx.ellipse(lx, ly, 8, 11, 0, 0, 7); ctx.fill();
      ctx.fillStyle = "#f9e79f"; ctx.beginPath(); ctx.ellipse(lx, ly, 3.5, 5, 0, 0, 7); ctx.fill();
    }
  }
  // Crates, barrels, sacks and a cart scattered as low cover dressing.
  const spots = [[70, 258], [330, 258], [520, 400], [760, 400], [250, 542], [700, 542], [90, 400], [790, 258]];
  spots.forEach(([x, y], i) => {
    if (i % 3 === 0) drawCrate(ctx, x, y);
    else if (i % 3 === 1) drawBarrel(ctx, x, y);
    else drawSackPile(ctx, x, y);
  });
  drawCart(ctx, 742, 640);
  drawPalmPot(ctx, 52, 120); drawPalmPot(ctx, 824, 150);
}

function drawCrate(ctx, x, y) {
  ctx.fillStyle = "#b07a3f"; ctx.fillRect(x - 20, y - 16, 40, 32);
  ctx.strokeStyle = "#7a4f1e"; ctx.lineWidth = 3; ctx.strokeRect(x - 20, y - 16, 40, 32);
  line(ctx, x - 20, y - 16, x + 20, y + 16); line(ctx, x + 20, y - 16, x - 20, y + 16);
}
function drawBarrel(ctx, x, y) {
  ctx.fillStyle = "#8d5a2b"; ctx.beginPath(); ctx.ellipse(x, y, 17, 20, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = "#5d3a14"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(x, y - 8, 17, 6, 0, 0, 7); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(x, y + 8, 17, 6, 0, 0, 7); ctx.stroke();
}
function drawSackPile(ctx, x, y) {
  for (const [dx, dy, c] of [[-14, 4, "#d35400"], [12, 6, "#b7950b"], [0, -10, "#922b21"]]) {
    ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x + dx, y + dy, 16, 13, 0, 0, 7); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,.35)"; ctx.beginPath(); ctx.ellipse(x + dx, y + dy - 6, 9, 4, 0, 0, 7); ctx.fill();
  }
}
function drawCart(ctx, x, y) {
  ctx.fillStyle = "#7a4f1e"; ctx.fillRect(x - 42, y - 18, 84, 30);
  ctx.fillStyle = "#e67e22"; ctx.beginPath(); ctx.ellipse(x - 18, y - 22, 22, 13, 0, 0, 7); ctx.fill();
  ctx.fillStyle = "#229954"; ctx.beginPath(); ctx.ellipse(x + 20, y - 22, 20, 12, 0, 0, 7); ctx.fill();
  ctx.fillStyle = "#4e2f0e";
  for (const dx of [-28, 28]) { ctx.beginPath(); ctx.arc(x + dx, y + 16, 11, 0, 7); ctx.fill(); }
}
function drawPalmPot(ctx, x, y) {
  ctx.fillStyle = "#a04000"; ctx.beginPath();
  ctx.moveTo(x - 14, y + 18); ctx.lineTo(x + 14, y + 18); ctx.lineTo(x + 9, y - 4); ctx.lineTo(x - 9, y - 4); ctx.fill();
  ctx.strokeStyle = "#1e8449"; ctx.lineWidth = 5; ctx.lineCap = "round";
  for (let i = 0; i < 5; i++) {
    const a = -Math.PI / 2 + (i - 2) * 0.55;
    ctx.beginPath(); ctx.moveTo(x, y - 4);
    ctx.quadraticCurveTo(x + Math.cos(a) * 26, y - 4 + Math.sin(a) * 26,
      x + Math.cos(a) * 40, y + 6 + Math.sin(a) * 30); ctx.stroke();
  }
}

// One big readable figure: robe, sash, head, hat, arms. Guards carry a
// spear; the thief carries the sack once stolen and freezes arms-up.
export function drawFigure(ctx, x, y, opts) {
  const { coat, hat, angle, frozen, carrying, label, alert } = opts;
  ctx.fillStyle = "rgba(60,35,5,.30)";
  ctx.beginPath(); ctx.ellipse(x, y + 24, 20, 7, 0, 0, 7); ctx.fill();
  if (frozen) { // statue plinth ring: stillness made visible
    ctx.strokeStyle = "#fdfefe"; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.ellipse(x, y + 22, 26, 10, 0, 0, 7); ctx.stroke();
    ctx.strokeStyle = "#2e86c1"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(x, y + 22, 31, 12, 0, 0, 7); ctx.stroke();
  }
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(x - 16, y + 24); ctx.lineTo(x - 11, y - 8); ctx.lineTo(x + 11, y - 8);
  ctx.lineTo(x + 16, y + 24); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,.85)"; ctx.fillRect(x - 12, y + 4, 24, 6); // sash
  ctx.strokeStyle = coat; ctx.lineWidth = 8; ctx.lineCap = "round";
  if (frozen) { // arms raised like market statuary
    line(ctx, x - 10, y - 4, x - 24, y - 24); line(ctx, x + 10, y - 4, x + 24, y - 24);
  } else {
    const sway = Math.sin(opts.tick * 6 + x) * 5;
    line(ctx, x - 10, y - 4, x - 19, y + 12 + sway);
    line(ctx, x + 10, y - 4, x + 19, y + 12 - sway);
  }
  if (opts.spear) {
    const sx = x + Math.cos(angle) * 18, sy = y + Math.sin(angle) * 10;
    ctx.strokeStyle = "#6e4518"; ctx.lineWidth = 4;
    line(ctx, sx, sy + 22, sx + Math.cos(angle) * 16, sy - 26);
    ctx.fillStyle = "#d5d8dc";
    ctx.beginPath(); ctx.moveTo(sx + Math.cos(angle) * 16, sy - 38);
    ctx.lineTo(sx + Math.cos(angle) * 10 - 5, sy - 24);
    ctx.lineTo(sx + Math.cos(angle) * 10 + 5, sy - 24); ctx.fill();
  }
  ctx.fillStyle = "#f0c297"; ctx.beginPath(); ctx.arc(x, y - 18, 11, 0, 7); ctx.fill();
  ctx.fillStyle = hat; ctx.beginPath(); ctx.ellipse(x, y - 26, 15, 7, 0, Math.PI, 0); ctx.fill();
  ctx.fillRect(x - 16, y - 27, 32, 4);
  // Eyes look along the facing: the cone starts at a face you can read.
  ctx.fillStyle = "#1b1b1b";
  ctx.beginPath(); ctx.arc(x + Math.cos(angle) * 6 - 3, y - 18 + Math.sin(angle) * 3, 2, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(x + Math.cos(angle) * 6 + 3, y - 18 + Math.sin(angle) * 3, 2, 0, 7); ctx.fill();
  if (carrying) {
    ctx.fillStyle = "#b7950b"; ctx.beginPath(); ctx.ellipse(x + 20, y + 2, 14, 17, 0.3, 0, 7); ctx.fill();
    ctx.fillStyle = "#f7dc6f"; ctx.font = "bold 13px system-ui"; ctx.textAlign = "center";
    ctx.fillText("$", x + 20, y + 7);
  }
  if (alert) {
    ctx.fillStyle = alert === "!" ? "#c0392b" : "#e67e22";
    ctx.font = "bold 30px system-ui"; ctx.textAlign = "center";
    ctx.fillText(alert, x + 22, y - 30);
  }
  if (label) {
    ctx.font = "bold 12px system-ui"; ctx.textAlign = "center";
    const w = ctx.measureText(label).width + 12;
    ctx.fillStyle = "rgba(20,30,45,.85)";
    roundRect(ctx, x - w / 2, y + 28, w, 18, 8); ctx.fill();
    ctx.fillStyle = "#fdfefe"; ctx.fillText(label, x, y + 41);
  }
}

export function drawCone(ctx, guard, danger) {
  const { x, y, angle } = guard, r = guard.type.cone, half = guard.type.angle / 2;
  const grad = ctx.createRadialGradient(x, y, 10, x, y, r);
  grad.addColorStop(0, danger ? "rgba(231,76,60,.62)" : "rgba(243,156,18,.58)");
  grad.addColorStop(1, danger ? "rgba(231,76,60,.16)" : "rgba(243,156,18,.20)");
  ctx.fillStyle = grad;
  ctx.beginPath(); ctx.moveTo(x, y);
  ctx.arc(x, y, r, angle - half, angle + half); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = danger ? "rgba(192,57,43,.95)" : "rgba(160,90,0,.85)";
  ctx.lineWidth = 2; ctx.stroke();
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function line(ctx, x1, y1, x2, y2) { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); }
