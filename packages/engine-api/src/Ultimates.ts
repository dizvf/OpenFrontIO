// Ten turns per second. One common reservoir, no carry-over between matches.
// Signed activation turn is snapshot-safe: bank positive, industry negative.
export const rules = {
  unlock: 300,
  recharge: 600,
  duration: 200,
  interestPercent: 10n,
  cap: 75000n,
  wages: 3n,
  recruitment: 0.5,
  bank: { name: "◆ Central Bank", enabled: true },
  industry: { name: "⚙ Industrial Revolution", enabled: true },
};
export type Power = "bank" | "industry";
export function cast(last: number, turn: number, key: Power) {
  if (
    (key !== "bank" && key !== "industry") ||
    !rules[key].enabled ||
    !Number.isSafeInteger(turn) ||
    turn < rules.unlock ||
    (last &&
      (turn - Math.abs(last) < rules.recharge || last > 0 !== (key === "bank")))
  )
    return 0;
  return key === "bank" ? turn : -turn;
}
export function interest(balance: bigint) {
  const amount = (balance * rules.interestPercent) / 100n;
  return amount > rules.cap ? rules.cap : amount;
}
