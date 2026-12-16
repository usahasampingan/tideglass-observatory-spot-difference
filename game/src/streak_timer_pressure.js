// Streak timer pressure: each set is a countdown whose rules come from
// the active observatory mode — SURVEY find +4s / misclick -5s, BLITZ a
// 0.45x clock with +2s / -8s, ZEN no clock at all (never expires, no
// misclick cost). A find grows the streak multiplier either way, so the
// clock is felt in the frame, not just read off it.

export function setTimeBudget(diffCount, budgetScale = 1) {
  return Math.round((40 + diffCount * 10) * budgetScale); // survey set 1: 120s … set 15: 250s
}

export class StreakTimer {
  constructor(diffCount, mode) {
    this.mode = mode;
    this.budget = setTimeBudget(diffCount, mode.budgetScale);
    this.remaining = this.budget;
    this.streak = 0;
    this.bestStreak = 0;
    this.expired = false;
  }
  tick(dtSeconds) {
    if (this.expired || this.mode.endlessClock) return;
    this.remaining -= dtSeconds;
    if (this.remaining <= 0) { this.remaining = 0; this.expired = true; }
  }
  onFind() {
    this.streak += 1;
    this.bestStreak = Math.max(this.bestStreak, this.streak);
    if (!this.mode.endlessClock) {
      this.remaining = Math.min(this.budget, this.remaining + this.mode.findBonus);
    }
    return (100 + (this.streak - 1) * 25) * this.mode.scoreScale;
  }
  onMisclick() {
    this.streak = 0;
    if (this.mode.endlessClock) return;
    this.remaining = Math.max(0, this.remaining - this.mode.misclickCost);
    if (this.remaining === 0) this.expired = true;
  }
  get fraction() { return this.mode.endlessClock ? 1 : this.remaining / this.budget; }
  get urgent() { return !this.mode.endlessClock && this.remaining <= 20; }
}
