import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGame } from '../context/GameContext';

const ACHIEVEMENT_DEFS = {
  first_steps:    { title: 'First Steps',         desc: 'Complete your first quest',            icon: '⚔️' },
  on_a_roll:      { title: 'On a Roll',            desc: '3 quests completed today',             icon: '🔥' },
  dedicated:      { title: 'Dedicated',            desc: 'Maintain a 7-day streak',              icon: '📅' },
  dragon_slayer:  { title: 'Dragon Slayer',        desc: 'Complete a Legendary quest',           icon: '🐉' },
  level_5:        { title: 'Apprentice',           desc: 'Reach Level 5',                        icon: '⭐' },
  level_10:       { title: 'Journeyman',           desc: 'Reach Level 10',                       icon: '🌟' },
  first_epic:     { title: 'Epic Challenger',      desc: 'Complete your first Epic quest',       icon: '💜' },
  rich:           { title: 'Gold Hoarder',         desc: 'Accumulate 1000 gold',                 icon: '💰' },
};

export function useAchievementChecker() {
  const { state, dispatch } = useGame();

  useEffect(() => {
    const { character, completedQuests } = state;
    const unlocked = state.achievements || [];

    const check = (id, condition) => {
      if (condition && !unlocked.includes(id)) {
        dispatch({ type: 'UNLOCK_ACHIEVEMENT', id });
      }
    };

    check('first_steps', completedQuests.length >= 1);
    check('dedicated', character.streak >= 7);
    check('rich', character.gold >= 1000);

    const todayStr = new Date().toDateString();
    const todayCount = completedQuests.filter(q => new Date(q.completedAt).toDateString() === todayStr).length;
    check('on_a_roll', todayCount >= 3);

    const hasLegendary = completedQuests.some(q => q.difficulty === 'legendary');
    check('dragon_slayer', hasLegendary);

    const hasEpic = completedQuests.some(q => q.difficulty === 'epic');
    check('first_epic', hasEpic);
  }, [state.completedQuests, state.character]);
}

export default function AchievementToast() {
  const { state, dispatch } = useGame();
  const [queue, setQueue] = useState([]);
  const [current, setCurrent] = useState(null);

  useEffect(() => {
    if (state.pendingAchievement) {
      setQueue(q => [...q, state.pendingAchievement]);
      dispatch({ type: 'CLEAR_ACHIEVEMENT_TOAST' });
    }
  }, [state.pendingAchievement]);

  useEffect(() => {
    if (!current && queue.length > 0) {
      setCurrent(queue[0]);
      setQueue(q => q.slice(1));
      const t = setTimeout(() => setCurrent(null), 3500);
      return () => clearTimeout(t);
    }
  }, [queue, current]);

  const ach = current ? ACHIEVEMENT_DEFS[current] : null;

  return (
    <AnimatePresence>
      {ach && (
        <motion.div
          key={current}
          initial={{ x: 340, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: 340, opacity: 0 }}
          transition={{ type: 'spring', bounce: 0.3, duration: 0.5 }}
          style={{
            position: 'fixed', bottom: 80, right: 20, zIndex: 3000,
            background: 'linear-gradient(160deg, #1c2333, #0f1520)',
            border: '2px solid #c8a020',
            borderRadius: 4, padding: '12px 16px',
            display: 'flex', alignItems: 'center', gap: 12,
            minWidth: 280, maxWidth: 340,
            boxShadow: '0 0 20px rgba(200,160,32,0.3), 0 8px 32px rgba(0,0,0,0.8)',
          }}
        >
          {/* Gold accent bar */}
          <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 2, background: 'linear-gradient(90deg, #c8a020, #ffd100, #c8a020)' }} />

          <div style={{
            width: 48, height: 48, flexShrink: 0,
            background: 'linear-gradient(135deg, #2a3a5c, #1a2540)',
            border: '2px solid #c8a020',
            borderRadius: 4,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 24,
            boxShadow: '0 0 12px rgba(200,160,32,0.4)',
          }}>
            {ach.icon}
          </div>

          <div>
            <div style={{ fontFamily: 'Cinzel, serif', fontSize: 9, color: '#c8a020', letterSpacing: 2, marginBottom: 3, textTransform: 'uppercase' }}>
              Achievement Unlocked
            </div>
            <div style={{ fontFamily: 'Cinzel, serif', fontSize: 13, color: '#f0e6c0', marginBottom: 2 }}>
              {ach.title}
            </div>
            <div style={{ fontFamily: 'Crimson Text, serif', fontSize: 12, color: '#7a6a5a', fontStyle: 'italic' }}>
              {ach.desc}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
