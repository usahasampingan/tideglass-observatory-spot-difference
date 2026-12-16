// Streak timer pressure: each set is a countdown. A find buys +4s and
// grows the streak multiplier; a misclick costs -5s and breaks the streak,
// so the clock is felt in the frame, not just read off it.

export const FIND_BONUS_SECONDS = 4;
export const MISCLICK_COST_SECONDS = 5;

export function setTimeBudget(diffCount) {
  return 40 + diffCount * 10; // set 1: 100s … set 10: 230s
}

export class StreakTimer {
  constructor(diffCount) {
    this.budget = setTimeBudget(diffCount);
    this.remaining = this.budget;
    this.streak = 0;
    this.bestStreak = 0;
    this.expired = false;
  }
  tick(dtSeconds) {
    if (this.expired) return;
    this.remaining -= dtSeconds;
    if (this.remaining <= 0) { this.remaining = 0; this.expired = true; }
  }
  onFind() {
    this.streak += 1;
    this.bestStreak = Math.max(this.bestStreak, this.streak);
    this.remaining = Math.min(this.budget, this.remaining + FIND_BONUS_SECONDS);
    return 100 + (this.streak - 1) * 25; // score for this find
  }
  onMisclick() {
    this.streak = 0;
    this.remaining = Math.max(0, this.remaining - MISCLICK_COST_SECONDS);
    if (this.remaining === 0) this.expired = true;
  }
  get fraction() { return this.remaining / this.budget; }
  get urgent() { return this.remaining <= 20; }
}
