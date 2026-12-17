// Proves the title numbers are real and the one rule behaves:
// frozen in a cone = safe, moving in a cone = alarm, cover blocks sight.
import { DISTRICTS, CAPTAINS, heistLayout } from "../game/src/districts-6-heists-30.js";
import { WARDEN_TYPES, STALLS_42, SACKS_60, GADGETS_36 } from "../game/src/wardens-8-stalls-42-sacks-60-gadgets-36.js";
import { suspicionRate, playerInCone } from "../game/src/wardens-see-only-movement.js";
import { grabOrWrapOffer, ghostGrade } from "../game/src/sweep-forecast-and-grab-or-wrap.js";

let failures = 0;
function check(name, ok) {
  console.log(`${ok ? "PASS" : "FAIL"} ${name}`);
  if (!ok) failures++;
}
check("6 districts", DISTRICTS.length === 6);
check("5 captains", CAPTAINS.length === 5);
check("8 warden types", WARDEN_TYPES.length === 8);
check("42 named stalls", STALLS_42.length === 42 && new Set(STALLS_42.map(s => s.name)).size === 42);
check("60 spice sacks", SACKS_60.length === 60 && new Set(SACKS_60.map(s => s.name)).size === 60);
check("36 gadgets", GADGETS_36.length === 36 && new Set(GADGETS_36.map(g => g.name)).size === 36);
const layouts = Array.from({ length: 30 }, (_, i) => heistLayout(i));
check("30 heists, each with stalls+prime+exit",
  layouts.every(l => l.stalls.length >= 6 && l.prime && l.exit && l.guardCount >= 3));
check("captain heists exist", layouts.some(l => l.captain));

const guard = { x: 200, y: 300, angle: 0, type: WARDEN_TYPES[2] };
const frozen = { x: 330, y: 300, speed: 0 };
const walking = { x: 330, y: 300, speed: 148 };
const dashing = { x: 330, y: 300, speed: 268 };
const creeping = { x: 330, y: 300, speed: 48 };
check("frozen in cone is safe (rate < 0)", suspicionRate(guard, frozen, [], 0) < 0);
check("walking in cone raises alarm", suspicionRate(guard, walking, [], 0) > 20);
check("dashing fills faster than walking",
  suspicionRate(guard, dashing, [], 0) > suspicionRate(guard, walking, [], 0));
check("creeping fills slower than walking",
  suspicionRate(guard, creeping, [], 0) < suspicionRate(guard, walking, [], 0));
const stall = [{ x: 250, y: 270, w: 40, h: 60 }];
check("stall cover blocks the cone", !playerInCone(guard, walking, stall).seen);
check("smoke breaks detection", suspicionRate(guard, dashing, [], 2) < 0);
const tester = { x: 200, y: 300, angle: 0, type: WARDEN_TYPES[6] };
check("statue-tester doubts a close frozen thief",
  suspicionRate(tester, { x: 280, y: 300, speed: 0 }, [], 0) > 0);
const offer = grabOrWrapOffer({ name: "Saffron Heart", value: 1000 });
check("YOUR CALL prices grab vs wrap",
  offer.grab.label.includes("+1000") && offer.wrap.label.includes("+600"));
check("ghost grade rewards unseen", ghostGrade(0, 10, 60) === "GHOST S+");

console.log(failures ? `${failures} FAILURES` : "ALL LOGIC TESTS PASS");
process.exit(failures ? 1 : 0);
