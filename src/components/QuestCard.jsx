import { motion } from 'framer-motion';
import { CATEGORIES, DIFFICULTIES } from '../data/gameEngine';
import { useGame } from '../context/GameContext';

export default function QuestCard({ quest }) {
  const { dispatch } = useGame();
  const cat = CATEGORIES[quest.category] || CATEGORIES.health;
  const diff = DIFFICULTIES[quest.difficulty] || DIFFICULTIES.medium;
  const isOverdue = quest.dueDate && new Date(quest.dueDate) < new Date();

  const complete = (e) => {
    e.stopPropagation();
    dispatch({ type: 'COMPLETE_QUEST', id: quest.id });
  };

  const daysRemaining = quest.dueDate
    ? Math.ceil((new Date(quest.dueDate) - new Date()) / 86400000)
    : null;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      whileHover={{ y: -2, boxShadow: `0 8px 24px rgba(0,0,0,0.6), 0 0 0 1px ${diff.color}44` }}
      style={{
        background: 'linear-gradient(160deg, #1c2333 0%, #141b28 100%)',
        border: `1px solid ${diff.color}66`,
        borderLeft: `3px solid ${diff.color}`,
        borderRadius: 4,
        padding: '12px 16px',
        marginBottom: 4,
        cursor: 'pointer',
        position: 'relative',
        boxShadow: '0 2px 8px rgba(0,0,0,0.5)',
      }}
    >
      {/* Overdue — WoW skull */}
      {isOverdue && (
        <span style={{
          position: 'absolute', top: 8, right: 10, fontSize: 16,
          filter: 'drop-shadow(0 0 4px #ff0000)',
        }}>💀</span>
      )}

      {/* Header row */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
        <span style={{ fontSize: 14 }}>{cat.icon}</span>
        {/* Quality-colored title like WoW item name */}
        <span style={{
          fontFamily: 'Cinzel, serif', fontSize: 14, fontWeight: 600,
          color: diff.color,
          textShadow: `0 0 8px ${diff.color}66`,
        }}>
          {quest.title}
        </span>
      </div>

      {quest.desc && (
        <div style={{
          fontFamily: 'Crimson Text, serif', fontSize: 13,
          color: '#a08878', fontStyle: 'italic', marginBottom: 8, paddingLeft: 22,
        }}>
          {quest.desc}
        </div>
      )}

      {/* Footer */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingLeft: 22 }}>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          {/* Item quality badge */}
          <span style={{
            fontSize: 11, color: diff.color, fontFamily: 'Cinzel, serif',
            background: `${diff.color}18`, border: `1px solid ${diff.color}44`,
            padding: '1px 8px', borderRadius: 2,
          }}>
            {diff.quality} • {diff.xp} XP
          </span>
          <span style={{ fontSize: 11, color: '#a08050', fontFamily: 'Cinzel, serif' }}>
            {cat.label}
          </span>
          {quest.recurrence && (
            <span style={{ fontSize: 11, color: '#6a8a6a' }}>↻ {quest.recurrence}</span>
          )}
          {daysRemaining !== null && (
            <span style={{ fontSize: 11, color: isOverdue ? '#ff4444' : '#a08050', fontStyle: 'italic' }}>
              {isOverdue ? '⚠ Overdue' : `${daysRemaining}d remaining`}
            </span>
          )}
        </div>

        <motion.button
          whileHover={{ borderColor: '#ffd100', color: '#ffd100' }}
          whileTap={{ scale: 0.95 }}
          onClick={complete}
          className="wow-btn"
          style={{ fontSize: 11, padding: '4px 14px' }}
        >
          Complete Quest
        </motion.button>
      </div>
    </motion.div>
  );
}
