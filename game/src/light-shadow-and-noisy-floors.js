// LIGHT, SHADOW AND NOISY FLOORS — the market at noon is not evenly lit.
// Awning shade halves how fast a cone fills; open sun fills it faster.
// Floors talk too: rugs are silent, stone is honest, broken crockery
// crunches and pulls the nearest warden's eyes toward the sound.

export const SHADE_ZONES = [
  { x: 150, y: 120, w: 300, h: 150, name: "awning shade" },
  { x: 560, y: 300, w: 280, h: 140, name: "arcade shade" },
  { x: 180, y: 470, w: 260, h: 130, name: "tarp shade" },
];

export const NOISY_FLOORS = [
  { x: 470, y: 140, w: 180, h: 90, kind: "crockery", noise: 2.2, name: "broken crockery" },
  { x: 90, y: 330, w: 200, h: 80, kind: "rug", noise: 0.35, name: "silent rug" },
  { x: 620, y: 500, w: 210, h: 90, kind: "crockery", noise: 2.2, name: "broken crockery" },
  { x: 330, y: 560, w: 220, h: 70, kind: "rug", noise: 0.35, name: "silent rug" },
];

function inside(p, z) {
  return p.x > z.x && p.x < z.x + z.w && p.y > z.y && p.y < z.y + z.h;
}

// Exposure multiplier for the gradual detection meter:
// shade 0.45, open noon sun 1.25. Frozen statues stay safe either way.
export function lightExposure(player) {
  for (const z of SHADE_ZONES) if (inside(player, z)) return { mult: 0.45, label: "SHADE" };
  return { mult: 1.25, label: "SUNLIT" };
}

// Footstep noise multiplier by floor surface under the thief.
export function floorNoise(player) {
  for (const f of NOISY_FLOORS) if (inside(player, f)) return { mult: f.noise, label: f.name };
  return { mult: 1.0, label: "stone" };
}

// Alert states a warden passes through as its meter climbs:
// patrol -> suspicious (?) -> investigate -> alert (!).
export function alertState(suspicion) {
  if (suspicion >= 100) return "ALERT";
  if (suspicion >= 65) return "INVESTIGATE";
  if (suspicion >= 30) return "SUSPICIOUS ?";
  return "PATROL";
}

export function drawLightAndFloors(ctx) {
  for (const z of SHADE_ZONES) {
    ctx.fillStyle = "rgba(38,64,96,0.20)";
    ctx.fillRect(z.x, z.y, z.w, z.h);
    ctx.fillStyle = "rgba(38,64,96,0.75)";
    ctx.font = "bold 13px system-ui";
    ctx.fillText("SHADE — cones fill half as fast", z.x + 10, z.y + 20);
  }
  for (const f of NOISY_FLOORS) {
    ctx.fillStyle = f.kind === "rug" ? "rgba(146,64,64,0.35)" : "rgba(120,90,40,0.35)";
    ctx.fillRect(f.x, f.y, f.w, f.h);
    ctx.fillStyle = "rgba(60,40,20,0.85)";
    ctx.font = "bold 13px system-ui";
    ctx.fillText(f.kind === "rug" ? "silent rug" : "CRUNCHY crockery — loud!", f.x + 10, f.y + 20);
  }
}
