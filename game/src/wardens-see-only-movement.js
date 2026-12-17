// THE ONE RULE: wardens see only movement.
// Stand still inside a vision cone and you are a statue in the market;
// move and the cone fills with alarm. Creeping fills it slowly, dashing
// fills it fast, and a statue-tester slowly doubts a frozen thief.

export function angleGap(a, b) {
  let d = a - b;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return Math.abs(d);
}

// Segment vs rectangle: stalls cut vision cones, so cover really hides you.
export function lineBlocked(x1, y1, x2, y2, rects) {
  for (const r of rects) {
    if (segmentHitsRect(x1, y1, x2, y2, r)) return true;
  }
  return false;
}
function segmentHitsRect(x1, y1, x2, y2, r) {
  const steps = 24;
  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    const x = x1 + (x2 - x1) * t, y = y1 + (y2 - y1) * t;
    if (x > r.x && x < r.x + r.w && y > r.y && y < r.y + r.h) return true;
  }
  return false;
}

export function playerInCone(guard, player, stalls) {
  const dx = player.x - guard.x, dy = player.y - guard.y;
  const dist = Math.hypot(dx, dy);
  if (dist > guard.type.cone) return { seen: false, dist };
  const facing = Math.atan2(dy, dx);
  if (angleGap(facing, guard.angle) > guard.type.angle / 2) return { seen: false, dist };
  if (lineBlocked(guard.x, guard.y, player.x, player.y, stalls)) return { seen: false, dist };
  return { seen: true, dist };
}

// Returns how fast this guard's suspicion moves this second.
// speed is the player's current px/s; 0 means frozen statue.
export function suspicionRate(guard, player, stalls, smoke) {
  if (smoke > 0) return -34;
  const { seen, dist } = playerInCone(guard, player, stalls);
  if (!seen) return -26;
  const closeness = 1.25 - dist / guard.type.cone;
  if (player.speed < 4) {
    // Frozen: safe, unless a statue-tester is close enough to doubt you.
    if (guard.type.testsStatues && dist < 105) return 7 * closeness;
    return -30;
  }
  if (player.speed < 62) return 13 * guard.type.fill * closeness; // creep
  const dashBonus = player.speed > 210 ? 1.7 : 1.0;
  return 46 * guard.type.fill * closeness * dashBonus; // walk / dash
}

export function motionLabel(player, anyCone) {
  if (player.speed < 4) return anyCone ? "STATUE — unseen" : "still";
  if (player.speed < 62) return "creeping";
  if (player.speed > 210) return "DASHING — seen!";
  return "moving — seen";
}
