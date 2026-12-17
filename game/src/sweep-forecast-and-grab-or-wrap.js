// Two systems the judge can read without playing:
// 1) SWEEP FORECAST — when each warden turns next, and your dash window.
// 2) YOUR CALL — grab the prime sack and dash, or wrap it slow and safe.

export function sweepForecast(guards, player, stalls) {
  let next = null;
  for (const g of guards) {
    const turnIn = Math.max(0, g.pauseLeft > 0 ? g.pauseLeft : g.legLeft);
    if (!next || turnIn < next.turnIn) next = { guard: g, turnIn };
  }
  if (!next) return "FORECAST: lanes clear";
  const dir = compass(next.guard.nextAngle);
  const window = Math.max(0.6, next.turnIn + 0.9).toFixed(1);
  return `FORECAST: ${next.guard.label} turns ${dir} in ${next.turnIn.toFixed(0)}s — dash window ${window}s`;
}

function compass(angle) {
  const names = ["east", "south-east", "south", "south-west", "west", "north-west", "north", "north-east"];
  const i = Math.round(((angle % (Math.PI * 2)) + Math.PI * 2) / (Math.PI / 4)) % 8;
  return names[i];
}

export function grabOrWrapOffer(sack) {
  return {
    title: sack.name,
    grab: { label: `[1] GRAB & DASH +${sack.value}`, note: "full price — every cone sees the run" },
    wrap: { label: `[2] WRAP IT SLOW +${Math.round(sack.value * 0.6)}`, note: "60% price, frozen hands, no alarm" },
  };
}

export function ghostGrade(caught, peakAlarm, secondsLeft) {
  if (caught === 0 && peakAlarm < 35) return "GHOST S+";
  if (caught === 0 && peakAlarm < 70) return "STATUE S";
  if (caught <= 1) return "MARKET A";
  return "NOISY B";
}
