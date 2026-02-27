export const REWARD_TIERS = {
  common: { label: 'Common', color: '#8B7355', glow: '#c8a96e', chance: 0.50 },
  uncommon: { label: 'Uncommon', color: '#4a8a4a', glow: '#6fcf6f', chance: 0.30 },
  rare: { label: 'Rare', color: '#4a6fa5', glow: '#6fa3e0', chance: 0.15 },
  epic: { label: 'Epic', color: '#7b4a9a', glow: '#b06fd4', chance: 0.04 },
  legendary: { label: 'Legendary', color: '#d4af37', glow: '#ffd700', chance: 0.01 },
};

export const DEFAULT_REWARDS = [
  // Common
  { id: 'c1', tier: 'common', title: 'Coffee Run', desc: 'Grab your favorite coffee — you earned it', emoji: '☕' },
  { id: 'c2', tier: 'common', title: 'Guilt-Free Scroll', desc: '20 minutes of doom scrolling, zero guilt', emoji: '📱' },
  { id: 'c3', tier: 'common', title: 'Episode Break', desc: 'Watch one episode of whatever you want', emoji: '📺' },
  { id: 'c4', tier: 'common', title: 'Carnivore Treat', desc: 'Steak bites, jerky, or your favorite snack', emoji: '🥩' },
  // Uncommon
  { id: 'u1', tier: 'uncommon', title: 'Skip the Gym', desc: 'Rest day — no guilt, you crushed it today', emoji: '💪' },
  { id: 'u2', tier: 'uncommon', title: 'Favorite Meal', desc: 'Order whatever you want, no cooking required', emoji: '🍽️' },
  { id: 'u3', tier: 'uncommon', title: '2-Hour Game Session', desc: 'Uninterrupted gaming, phones down', emoji: '🎮' },
  { id: 'u4', tier: 'uncommon', title: 'Sleep In Saturday', desc: 'No alarm. Sleep until your body says stop', emoji: '😴' },
  // Rare
  { id: 'r1', tier: 'rare', title: 'Dinner Out', desc: 'Anywhere you want — no budget, just enjoy', emoji: '🍾' },
  { id: 'r2', tier: 'rare', title: '$100 Splurge', desc: 'Buy that thing you\'ve been thinking about', emoji: '🛍️' },
  { id: 'r3', tier: 'rare', title: 'Full Rest Day', desc: 'Nothing productive. Zero work. Full recharge', emoji: '🧘' },
  // Epic
  { id: 'e1', tier: 'epic', title: 'Weekend Trip', desc: 'Plan a weekend getaway — no laptop allowed', emoji: '✈️' },
  { id: 'e2', tier: 'epic', title: '$200 Splurge', desc: 'Major purchase, zero justification needed', emoji: '💳' },
  { id: 'e3', tier: 'epic', title: 'Concert Tickets', desc: 'Anyone you want to see — book it tonight', emoji: '🎵' },
  // Legendary
  { id: 'l1', tier: 'legendary', title: 'International Trip', desc: 'Book it. You\'ve earned this one.', emoji: '🌍' },
  { id: 'l2', tier: 'legendary', title: 'Dream Purchase', desc: 'That major gear or experience you\'ve wanted', emoji: '⭐' },
];

export function rollReward(difficulty, streakDays, fortuneStat) {
  const difficultyMods = {
    trivial: -0.20, easy: -0.10, medium: 0,
    hard: 0.10, epic: 0.20, legendary: 1.0,
  };
  const streakBonus = Math.min(streakDays * 0.01, 0.10);
  const fortuneBonus = Math.max(0, (fortuneStat - 10) * 0.005);
  const baseChance = 0.70 + (difficultyMods[difficulty] || 0) + streakBonus + fortuneBonus;

  if (difficulty === 'legendary' || Math.random() < baseChance) {
    // Roll tier
    const roll = Math.random();
    let cumulative = 0;
    for (const [tier, data] of Object.entries(REWARD_TIERS)) {
      cumulative += data.chance;
      if (roll < cumulative) return tier;
    }
    return 'common';
  }
  return null; // No reward
}

export function pickReward(tier, rewards) {
  const tierRewards = rewards.filter(r => r.tier === tier);
  if (!tierRewards.length) return null;
  return tierRewards[Math.floor(Math.random() * tierRewards.length)];
}
