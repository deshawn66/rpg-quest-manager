import { createContext, useContext, useReducer, useEffect } from 'react';
import { DEFAULT_CHARACTER, SAMPLE_QUESTS, calcXPGain, DIFFICULTIES, levelFromXP } from '../data/gameEngine';
import { DEFAULT_REWARDS, rollReward, pickReward } from '../data/rewards';

const GameContext = createContext(null);

// Equipment loot tables
const EQUIPMENT_LOOT = {
  head:    [{ name: "Helm of the Relentless COO",     emoji: "🪖", stats: [{name:"Vitality",val:5},{name:"Wisdom",val:3}],     flavor: "Worn by those who answer emails at midnight." }],
  chest:   [{ name: "Chestplate of Pipeline Mastery", emoji: "🦺", stats: [{name:"Fortune",val:8},{name:"Vitality",val:4}],     flavor: "Crafted from a thousand closed loans." }],
  weapon:  [{ name: "Blade of Decisive Action",       emoji: "⚔️", stats: [{name:"Wisdom",val:6},{name:"Charisma",val:4}],      flavor: "He who hesitates pays more in closing costs." }],
  offhand: [{ name: "Shield of Compliance",           emoji: "🛡️", stats: [{name:"Vitality",val:6},{name:"Fortune",val:3}],     flavor: "25 states. Zero violations." }],
  hands:   [{ name: "Gloves of the Morning Grind",    emoji: "🧤", stats: [{name:"Wisdom",val:4},{name:"Fortune",val:4}],       flavor: "These hands built the system." }],
  legs:    [{ name: "Greaves of Forward Motion",      emoji: "👖", stats: [{name:"Charisma",val:5},{name:"Vitality",val:5}],    flavor: "Always moving. Never settling." }],
  feet:    [{ name: "Boots of the Early Riser",       emoji: "👢", stats: [{name:"Fortune",val:6},{name:"Wisdom",val:4}],       flavor: "5 AM. Phoenix time. Carnivore protocol active." }],
  neck:    [{ name: "Amulet of Strategic Vision",     emoji: "📿", stats: [{name:"Charisma",val:7},{name:"Wisdom",val:5}],      flavor: "See three moves ahead. Always." }],
};

function rollEquipment(difficulty, existing) {
  const epicChance = 0.15;
  const legendaryChance = 0.40;
  const roll = Math.random();
  const shouldDrop = (difficulty === 'epic' && roll < epicChance) || (difficulty === 'legendary' && roll < legendaryChance);
  if (!shouldDrop) return null;

  const slots = Object.keys(EQUIPMENT_LOOT).filter(s => !existing[s]);
  if (!slots.length) return null;

  const slotId = slots[Math.floor(Math.random() * slots.length)];
  const base = EQUIPMENT_LOOT[slotId][0];
  const quality = difficulty === 'legendary' ? 'legendary' : 'epic';
  const ilvl = difficulty === 'legendary' ? 200 + Math.floor(Math.random() * 50) : 100 + Math.floor(Math.random() * 50);

  return { slotId, item: { ...base, quality, ilvl, slot: slotId.charAt(0).toUpperCase() + slotId.slice(1) } };
}

const initialState = {
  character: DEFAULT_CHARACTER,
  quests: SAMPLE_QUESTS,
  rewards: DEFAULT_REWARDS,
  completedQuests: [],
  achievements: [],
  equipment: {},
  pendingReward: null,
  pendingAchievement: null,
  levelUpData: null,
  notification: null,
};

function reducer(state, action) {
  switch (action.type) {
    case 'LOAD_STATE': return { ...initialState, ...action.payload };

    case 'UPDATE_CHARACTER':
      return { ...state, character: { ...state.character, ...action.payload } };

    case 'ADD_QUEST':
      return { ...state, quests: [...state.quests, action.payload] };

    case 'COMPLETE_QUEST': {
      const quest = state.quests.find(q => q.id === action.id);
      if (!quest) return state;
      const char = state.character;
      const diff = DIFFICULTIES[quest.difficulty];
      const today = new Date().toDateString();
      const isFirstToday = char.lastActiveDate !== today;
      const xpGained = calcXPGain(diff.xp, quest.category, char.class, char.streak, isFirstToday);
      const newTotalXP = char.totalXP + xpGained;
      const oldLevel = levelFromXP(char.totalXP).level;
      const newLevel = levelFromXP(newTotalXP).level;
      const didLevelUp = newLevel > oldLevel;
      const newStreak = isFirstToday ? char.streak + 1 : char.streak;
      const newCategoryCount = { ...char.categoryCount, [quest.category]: (char.categoryCount[quest.category] || 0) + 1 };

      // Loot rolls
      const tier = rollReward(quest.difficulty, newStreak, char.stats.fortune);
      const reward = tier ? pickReward(tier, state.rewards) : null;
      const equipDrop = rollEquipment(quest.difficulty, state.equipment);

      const updatedQuests = quest.recurrence
        ? state.quests.map(q => q.id === action.id ? { ...q, status: 'available' } : q)
        : state.quests.filter(q => q.id !== action.id);

      return {
        ...state,
        quests: updatedQuests,
        completedQuests: [...state.completedQuests, { ...quest, completedAt: Date.now(), xpGained }],
        equipment: equipDrop
          ? { ...state.equipment, [equipDrop.slotId]: equipDrop.item }
          : state.equipment,
        character: {
          ...char,
          totalXP: newTotalXP,
          streak: newStreak,
          lastActiveDate: today,
          questsCompleted: char.questsCompleted + 1,
          categoryCount: newCategoryCount,
          gold: char.gold + Math.round(diff.xp * 0.5),
          talentPoints: didLevelUp && newLevel % 5 === 0 ? char.talentPoints + 1 : char.talentPoints,
          stats: didLevelUp ? {
            vitality: Math.min(100, char.stats.vitality + 1),
            wisdom: Math.min(100, char.stats.wisdom + 1),
            fortune: Math.min(100, char.stats.fortune + 1),
            charisma: Math.min(100, char.stats.charisma + 1),
          } : char.stats,
        },
        pendingReward: reward ? { reward, tier } : { reward: null, tier: null },
        levelUpData: didLevelUp ? { newLevel } : null,
        notification: { text: `+${xpGained} XP`, type: 'xp' },
      };
    }

    case 'UNLOCK_ACHIEVEMENT': {
      if (state.achievements.includes(action.id)) return state;
      return {
        ...state,
        achievements: [...state.achievements, action.id],
        pendingAchievement: action.id,
      };
    }

    case 'CLEAR_ACHIEVEMENT_TOAST': return { ...state, pendingAchievement: null };
    case 'CLEAR_REWARD': return { ...state, pendingReward: null };
    case 'CLEAR_LEVEL_UP': return { ...state, levelUpData: null };
    case 'CLEAR_NOTIFICATION': return { ...state, notification: null };
    case 'DELETE_QUEST': return { ...state, quests: state.quests.filter(q => q.id !== action.id) };
    case 'UPDATE_QUEST': return { ...state, quests: state.quests.map(q => q.id === action.payload.id ? { ...q, ...action.payload } : q) };

    default: return state;
  }
}

export function GameProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  useEffect(() => {
    const saved = localStorage.getItem('rpg-quest-state-v2');
    if (saved) {
      try { dispatch({ type: 'LOAD_STATE', payload: JSON.parse(saved) }); } catch {}
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('rpg-quest-state-v2', JSON.stringify(state));
  }, [state]);

  return <GameContext.Provider value={{ state, dispatch }}>{children}</GameContext.Provider>;
}

export function useGame() { return useContext(GameContext); }
