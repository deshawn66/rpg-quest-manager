// WoW-style classes
export const CLASSES = {
  warrior:  { label: 'Warrior',  bonus: { health: 1.20 }, icon: '⚔️', color: '#c79c6e', desc: '+20% Health XP' },
  paladin:  { label: 'Paladin',  bonus: { relationships: 1.20 }, icon: '🛡️', color: '#f58cba', desc: '+20% Relationships XP' },
  hunter:   { label: 'Hunter',   bonus: { health: 1.10, money: 1.10 }, icon: '🏹', color: '#abd473', desc: '+10% Health & Money XP' },
  rogue:    { label: 'Rogue',    bonus: { money: 1.20 }, icon: '🗡️', color: '#fff569', desc: '+20% Money XP' },
  mage:     { label: 'Mage',     bonus: { intelligence: 1.20 }, icon: '🔮', color: '#69ccf0', desc: '+20% Intelligence XP' },
  warlock:  { label: 'Warlock',  bonus: { intelligence: 1.10, money: 1.10 }, icon: '💀', color: '#9482c9', desc: '+10% Intelligence & Money XP' },
  druid:    { label: 'Druid',    bonus: { all: 1.05 }, icon: '🌿', color: '#ff7d0a', desc: '+5% All XP' },
  priest:   { label: 'Priest',   bonus: { relationships: 1.10, health: 1.10 }, icon: '✨', color: '#f0e6c0', desc: '+10% Relationships & Health XP' },
};

// WoW item quality = difficulty
export const DIFFICULTIES = {
  trivial:   { label: 'Trivial',   xp: 10,  stars: 0.5, color: '#9d9d9d', quality: 'Poor' },
  easy:      { label: 'Easy',      xp: 25,  stars: 1,   color: '#1eff00', quality: 'Uncommon' },
  medium:    { label: 'Medium',    xp: 50,  stars: 2,   color: '#0070ff', quality: 'Rare' },
  hard:      { label: 'Hard',      xp: 100, stars: 3,   color: '#a335ee', quality: 'Epic' },
  epic:      { label: 'Epic',      xp: 200, stars: 4,   color: '#ff8000', quality: 'Legendary' },
  legendary: { label: 'Legendary', xp: 500, stars: 5,   color: '#ff8000', quality: 'Artifact' },
};

export const CATEGORIES = {
  health:        { label: 'Health',        color: '#ff4444', icon: '❤️',  wow: 'Warrior' },
  intelligence:  { label: 'Intelligence',  color: '#69ccf0', icon: '🔮', wow: 'Mage' },
  money:         { label: 'Money',         color: '#ffd100', icon: '💰', wow: 'Rogue' },
  relationships: { label: 'Relationships', color: '#f58cba', icon: '🤝', wow: 'Paladin' },
};

export function xpForLevel(level) {
  return level * level * 50 + level * 50;
}

export function levelFromXP(totalXP) {
  let level = 1;
  let accumulated = 0;
  while (true) {
    const needed = xpForLevel(level);
    if (accumulated + needed > totalXP) break;
    accumulated += needed;
    level++;
    if (level >= 100) break;
  }
  const lvl = Math.max(1, level);
  const needed = xpForLevel(lvl);
  const currentXP = totalXP - accumulated;
  return { level: lvl, currentXP: Math.max(0, currentXP), nextLevelXP: needed };
}

export function calcHP(vitality) { return 100 + vitality * 5; }
export function calcMP(wisdom)   { return 50  + wisdom * 3; }

export function calcXPGain(baseXP, category, characterClass, streakDays, isFirstToday) {
  let xp = baseXP;
  const cls = CLASSES[characterClass];
  if (cls?.bonus?.all)              xp *= cls.bonus.all;
  if (cls?.bonus?.[category])       xp *= cls.bonus[category];
  if (streakDays > 0)               xp *= (1 + Math.min(streakDays * 0.10, 1.0));
  if (isFirstToday)                 xp += 25;
  return Math.round(xp);
}

export const DEFAULT_CHARACTER = {
  name: 'Deshawn',
  title: 'the Unyielding',
  class: 'druid',
  totalXP: 0,
  stats: { vitality: 10, wisdom: 10, fortune: 10, charisma: 10 },
  gold: 0,
  talentPoints: 0,
  talents: {},
  streak: 0,
  lastActiveDate: null,
  questsCompleted: 0,
  categoryCount: { health: 0, intelligence: 0, money: 0, relationships: 0 },
};

export const SAMPLE_QUESTS = [
  { id: 'sq1', title: 'Clear the Inbox', desc: 'Triage all urgent emails before the morning is gone', category: 'money', difficulty: 'easy', status: 'available', createdAt: Date.now(), dueDate: null, recurrence: 'daily' },
  { id: 'sq2', title: 'Honor the Protocol', desc: 'Carnivore all day. No exceptions.', category: 'health', difficulty: 'medium', status: 'available', createdAt: Date.now(), dueDate: null, recurrence: 'daily' },
  { id: 'sq3', title: 'Assign a Quest (Delegate)', desc: 'Delegate one task and log it in the system', category: 'relationships', difficulty: 'easy', status: 'available', createdAt: Date.now(), dueDate: null },
  { id: 'sq4', title: 'Walk the Pipeline', desc: 'Review the closing desk list end to end', category: 'money', difficulty: 'medium', status: 'available', createdAt: Date.now(), dueDate: null, recurrence: 'daily' },
  { id: 'sq5', title: 'Seek Ancient Knowledge', desc: 'Read, listen, or watch something that teaches you', category: 'intelligence', difficulty: 'easy', status: 'available', createdAt: Date.now(), dueDate: null },
];
