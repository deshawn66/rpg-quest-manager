import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGame } from '../context/GameContext';

function BuffIcon({ buff, onHover, onLeave }) {
  return (
    <motion.div
      onMouseEnter={onHover}
      onMouseLeave={onLeave}
      whileHover={{ scale: 1.15 }}
      style={{
        width: 32, height: 32, cursor: 'pointer', position: 'relative',
        background: 'linear-gradient(135deg, #2a3a5c, #1a2540)',
        border: `2px solid ${buff.color}`,
        borderRadius: 4,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 16,
        boxShadow: `0 0 8px ${buff.color}66`,
      }}
    >
      {buff.icon}
      {/* Timer ring */}
      <svg style={{ position: 'absolute', inset: -2, width: 36, height: 36 }} viewBox="0 0 36 36">
        <circle cx="18" cy="18" r="16" fill="none" stroke={buff.color} strokeWidth="2" strokeOpacity="0.3"
          strokeDasharray={`${buff.pct * 100.5} 100.5`} strokeLinecap="round"
          transform="rotate(-90 18 18)" />
      </svg>
    </motion.div>
  );
}

function BuffTooltip({ buff, visible }) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          style={{
            position: 'absolute', bottom: '110%', left: '50%',
            transform: 'translateX(-50%)',
            background: 'linear-gradient(160deg, #1c2333, #0f1520)',
            border: '1px solid #c8a020',
            borderRadius: 4, padding: '10px 14px',
            minWidth: 180, zIndex: 100,
            boxShadow: '0 4px 20px rgba(0,0,0,0.8)',
            pointerEvents: 'none',
          }}
        >
          <div style={{ fontFamily: 'Cinzel, serif', fontSize: 12, color: buff.color, marginBottom: 4 }}>
            {buff.icon} {buff.name}
          </div>
          <div style={{ fontFamily: 'Crimson Text, serif', fontSize: 12, color: '#1eff00', marginBottom: 4 }}>
            {buff.effect}
          </div>
          <div style={{ fontFamily: 'Crimson Text, serif', fontSize: 11, color: '#6a5a4a', fontStyle: 'italic' }}>
            {buff.duration}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default function BuffBar() {
  const { state } = useGame();
  const { character, completedQuests } = state;
  const [hoveredBuff, setHoveredBuff] = useState(null);

  const todayStr = new Date().toDateString();
  const todayCount = completedQuests.filter(q => new Date(q.completedAt).toDateString() === todayStr).length;
  const hasFirstToday = todayCount >= 1;

  const activeBuffs = [];

  if (!hasFirstToday) {
    activeBuffs.push({
      id: 'first_quest',
      icon: '⚡', name: 'First Blood',
      effect: '+25 bonus XP on first quest',
      duration: 'Until first quest today',
      color: '#ffd100', pct: 0.8,
    });
  }

  if (todayCount >= 3) {
    activeBuffs.push({
      id: 'on_a_roll',
      icon: '🔥', name: 'On a Roll',
      effect: '+25% XP bonus',
      duration: 'Expires at midnight',
      color: '#ff8000', pct: 0.6,
    });
  }

  if (character.streak >= 2) {
    const pct = Math.min(character.streak / 30, 1);
    activeBuffs.push({
      id: 'streak',
      icon: '🌟', name: 'Streak Power',
      effect: `+${Math.min(character.streak * 10, 100)}% XP`,
      duration: `${character.streak}-day streak active`,
      color: '#a335ee', pct,
    });
  }

  if (!activeBuffs.length) return null;

  return (
    <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
      {activeBuffs.map(buff => (
        <div key={buff.id} style={{ position: 'relative' }}>
          <BuffIcon
            buff={buff}
            onHover={() => setHoveredBuff(buff.id)}
            onLeave={() => setHoveredBuff(null)}
          />
          <BuffTooltip buff={buff} visible={hoveredBuff === buff.id} />
        </div>
      ))}
    </div>
  );
}
