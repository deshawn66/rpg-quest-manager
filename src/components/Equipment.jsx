import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGame } from '../context/GameContext';

const SLOT_DEFS = [
  { id: 'head',     label: 'Head',     icon: '🪖', pos: { top: 20,  left: '50%', transform: 'translateX(-50%)' } },
  { id: 'neck',     label: 'Neck',     icon: '📿', pos: { top: 20,  right: 60 } },
  { id: 'chest',    label: 'Chest',    icon: '🦺', pos: { top: 100, left: '50%', transform: 'translateX(-50%)' } },
  { id: 'weapon',   label: 'Weapon',   icon: '⚔️', pos: { top: 100, left: 30 } },
  { id: 'offhand',  label: 'Off-Hand', icon: '🛡️', pos: { top: 100, right: 30 } },
  { id: 'hands',    label: 'Hands',    icon: '🧤', pos: { top: 180, left: 30 } },
  { id: 'legs',     label: 'Legs',     icon: '👖', pos: { top: 180, right: 30 } },
  { id: 'feet',     label: 'Feet',     icon: '👢', pos: { bottom: 20, left: '50%', transform: 'translateX(-50%)' } },
];

const QUALITY_COLORS = {
  uncommon: '#1eff00', rare: '#0070ff', epic: '#a335ee', legendary: '#ff8000',
};

function ItemTooltip({ item }) {
  const color = QUALITY_COLORS[item.quality] || '#ffffff';
  return (
    <motion.div
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      style={{
        position: 'absolute', bottom: '110%', left: '50%', transform: 'translateX(-50%)',
        background: 'linear-gradient(160deg, #1c2333, #0f1520)',
        border: `1px solid ${color}`,
        borderRadius: 4, padding: '12px 14px',
        minWidth: 200, zIndex: 200,
        boxShadow: `0 0 20px ${color}33, 0 8px 32px rgba(0,0,0,0.9)`,
        pointerEvents: 'none',
      }}
    >
      <div style={{ fontFamily: 'Cinzel, serif', fontSize: 13, color, marginBottom: 4 }}>{item.name}</div>
      <div style={{ fontFamily: 'Crimson Text, serif', fontSize: 11, color: '#a08050', marginBottom: 6 }}>
        Item Level {item.ilvl} · {item.slot}
      </div>
      {item.stats.map((s, i) => (
        <div key={i} style={{ fontFamily: 'Crimson Text, serif', fontSize: 12, color: '#1eff00' }}>+{s.val} {s.name}</div>
      ))}
      {item.flavor && (
        <div style={{ fontFamily: 'Crimson Text, serif', fontSize: 11, color: '#6a5a8a', fontStyle: 'italic', marginTop: 6, borderTop: '1px solid #2a3a5c', paddingTop: 6 }}>
          "{item.flavor}"
        </div>
      )}
    </motion.div>
  );
}

function EquipSlot({ slot, item }) {
  const [showTip, setShowTip] = useState(false);
  const color = item ? (QUALITY_COLORS[item.quality] || '#ffffff') : '#3a4a5a';

  return (
    <div
      style={{ position: 'absolute', ...slot.pos }}
      onMouseEnter={() => item && setShowTip(true)}
      onMouseLeave={() => setShowTip(false)}
    >
      <motion.div
        whileHover={{ scale: 1.08, borderColor: item ? color : '#6a7a8a' }}
        style={{
          width: 44, height: 44,
          background: item
            ? `linear-gradient(135deg, ${color}18, #1c2333)`
            : 'linear-gradient(135deg, #0f1520, #0a0e14)',
          border: `2px solid ${color}`,
          borderRadius: 4,
          display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
          cursor: item ? 'pointer' : 'default',
          boxShadow: item ? `0 0 10px ${color}44` : 'none',
          position: 'relative',
        }}
      >
        <div style={{ fontSize: item ? 22 : 18, opacity: item ? 1 : 0.3 }}>
          {item ? item.emoji : slot.icon}
        </div>
        {!item && (
          <div style={{ fontFamily: 'Cinzel, serif', fontSize: 6, color: '#3a4a5a', letterSpacing: 0.5, marginTop: 1 }}>
            {slot.label}
          </div>
        )}
        <AnimatePresence>
          {showTip && item && <ItemTooltip item={item} />}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}

export default function Equipment() {
  const { state } = useGame();
  const equipment = state.equipment || {};

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
      {/* Paper doll */}
      <div>
        <div style={{ fontFamily: 'Cinzel, serif', fontSize: 11, color: '#c8a020', letterSpacing: 2, marginBottom: 12 }}>
          ✦ EQUIPMENT
        </div>
        <div style={{
          background: 'linear-gradient(160deg, #1c2333, #0f1520)',
          border: '1px solid #c8a02044',
          borderRadius: 4,
          position: 'relative',
          height: 300,
        }}>
          {/* Character silhouette */}
          <div style={{
            position: 'absolute', top: '50%', left: '50%',
            transform: 'translate(-50%, -50%)',
            width: 60, height: 120, opacity: 0.15,
            background: 'linear-gradient(180deg, #c8a020, #7a5c10)',
            borderRadius: '30px 30px 10px 10px',
          }} />
          <div style={{
            position: 'absolute', top: '25%', left: '50%',
            transform: 'translate(-50%, -50%)',
            width: 32, height: 32,
            background: '#c8a02022',
            borderRadius: '50%',
            border: '1px solid #c8a02044',
          }} />

          {SLOT_DEFS.map(slot => (
            <EquipSlot key={slot.id} slot={slot} item={equipment[slot.id] || null} />
          ))}
        </div>
      </div>

      {/* Item list */}
      <div>
        <div style={{ fontFamily: 'Cinzel, serif', fontSize: 11, color: '#c8a020', letterSpacing: 2, marginBottom: 12 }}>
          ✦ COLLECTED ITEMS ({Object.keys(equipment).length}/8)
        </div>
        {Object.keys(equipment).length === 0 ? (
          <div style={{
            background: 'linear-gradient(160deg, #1c2333, #0f1520)',
            border: '1px solid #c8a02022',
            borderRadius: 4, padding: 30,
            textAlign: 'center',
            fontFamily: 'Crimson Text, serif', fontSize: 14,
            color: '#3a3028', fontStyle: 'italic',
          }}>
            No items yet.<br />Complete Epic and Legendary quests<br />to find equipment.
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {Object.entries(equipment).map(([slotId, item]) => {
              const color = QUALITY_COLORS[item.quality] || '#ffffff';
              return (
                <div key={slotId} style={{
                  background: 'linear-gradient(160deg, #1c2333, #141b28)',
                  border: `1px solid ${color}44`,
                  borderRadius: 4, padding: '8px 12px',
                  display: 'flex', gap: 10, alignItems: 'center',
                }}>
                  <span style={{ fontSize: 24 }}>{item.emoji}</span>
                  <div>
                    <div style={{ fontFamily: 'Cinzel, serif', fontSize: 12, color }}>{item.name}</div>
                    <div style={{ fontFamily: 'Crimson Text, serif', fontSize: 11, color: '#6a5a4a' }}>
                      ilvl {item.ilvl} · {item.slot}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
