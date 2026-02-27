import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { GameProvider, useGame } from './context/GameContext';
import { levelFromXP, CLASSES } from './data/gameEngine';
import QuestCard from './components/QuestCard';
import CharacterSheet from './components/CharacterSheet';
import RewardChest from './components/RewardChest';
import AddQuestModal from './components/AddQuestModal';
import AchievementToast, { useAchievementChecker } from './components/AchievementToast';
import FloatingXP from './components/FloatingXP';
import BuffBar from './components/BuffBar';
import Minimap from './components/Minimap';
import Equipment from './components/Equipment';
import './index.css';

const TABS = [
  { id: 'quests',    label: 'Quest Log',   icon: '📜' },
  { id: 'character', label: 'Character',   icon: '⚔️' },
  { id: 'equipment', label: 'Equipment',   icon: '🛡️' },
  { id: 'log',       label: 'Chronicles',  icon: '📖' },
  { id: 'rewards',   label: 'Loot',        icon: '💎' },
];

const QUALITY_COLORS = {
  common: '#ffffff', uncommon: '#1eff00', rare: '#0070ff',
  epic: '#a335ee', legendary: '#ff8000',
};

function LevelUpOverlay() {
  const { state, dispatch } = useGame();
  if (!state.levelUpData) return null;
  const { newLevel } = state.levelUpData;
  const msgs = ["You have become more powerful.", "The Horde trembles.", "For the Alliance!", "Your legend grows.", "Gratz!", "Achievement unlocked.", "Ding! Ding! Ding!"];

  return (
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      style={{
        position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.92)',
        display: 'flex', flexDirection: 'column', alignItems: 'center',
        justifyContent: 'center', zIndex: 2000,
      }}
      onClick={() => dispatch({ type: 'CLEAR_LEVEL_UP' })}
    >
      {[...Array(8)].map((_, i) => (
        <motion.div key={i}
          initial={{ opacity: 0, scaleY: 0 }}
          animate={{ opacity: [0, 0.4, 0], scaleY: [0, 1, 0] }}
          transition={{ duration: 2, delay: i * 0.1 }}
          style={{
            position: 'absolute', top: '50%', left: '50%',
            width: 2, height: '60vh',
            background: 'linear-gradient(180deg, #ffd100, transparent)',
            transformOrigin: 'top',
            transform: `translateX(-50%) rotate(${i * 45}deg)`,
          }}
        />
      ))}
      <motion.div
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', bounce: 0.5, delay: 0.3 }}
        style={{ textAlign: 'center', position: 'relative' }}
      >
        <div style={{ fontSize: 72, marginBottom: 8, filter: 'drop-shadow(0 0 20px #ffd100)' }}>⭐</div>
        <div style={{ fontFamily: 'Cinzel, serif', fontSize: 52, fontWeight: 700, color: '#ffd100', letterSpacing: 6, textShadow: '0 0 30px #ffd100, 0 0 60px #ffd10066' }}>
          DING!
        </div>
        <div style={{ fontFamily: 'Cinzel, serif', fontSize: 20, color: '#c8a020', marginTop: 4, letterSpacing: 3 }}>
          LEVEL {newLevel}
        </div>
        <div style={{ fontFamily: 'Crimson Text, serif', fontSize: 16, color: '#a08878', fontStyle: 'italic', marginTop: 12 }}>
          {msgs[newLevel % msgs.length]}
        </div>
        <div style={{ fontFamily: 'Cinzel, serif', fontSize: 10, color: '#6a5a4a', marginTop: 20, letterSpacing: 2 }}>
          CLICK TO CONTINUE
        </div>
      </motion.div>
    </motion.div>
  );
}

function RewardsTab() {
  const { state } = useGame();
  const tiers = ['legendary', 'epic', 'rare', 'uncommon', 'common'];
  return (
    <div>
      <div style={{ fontFamily: 'Cinzel, serif', fontSize: 11, color: '#c8a020', letterSpacing: 3, marginBottom: 16, textAlign: 'center' }}>✦ LOOT TABLE ✦</div>
      {tiers.map(tier => {
        const tierRewards = state.rewards.filter(r => r.tier === tier);
        const color = QUALITY_COLORS[tier];
        return (
          <div key={tier} style={{ marginBottom: 20 }}>
            <div style={{ fontFamily: 'Cinzel, serif', fontSize: 11, color, letterSpacing: 2, marginBottom: 8, textTransform: 'uppercase', textShadow: `0 0 8px ${color}66` }}>
              ⬦ {tier}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 6 }}>
              {tierRewards.map(r => (
                <div key={r.id} style={{ background: 'linear-gradient(160deg, #1c2333, #141b28)', border: `1px solid ${color}44`, borderRadius: 4, padding: '10px 14px', display: 'flex', gap: 10, alignItems: 'center' }}>
                  <span style={{ fontSize: 24 }}>{r.emoji}</span>
                  <div>
                    <div style={{ fontFamily: 'Cinzel, serif', fontSize: 12, color }}>{r.title}</div>
                    <div style={{ fontFamily: 'Crimson Text, serif', fontSize: 12, color: '#7a6a5a', fontStyle: 'italic' }}>{r.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function Chronicles() {
  const { state } = useGame();
  if (!state.completedQuests.length) {
    return <div style={{ textAlign: 'center', padding: 60, color: '#3a3028', fontStyle: 'italic', fontFamily: 'Crimson Text, serif', fontSize: 16 }}>The chronicles await your deeds.</div>;
  }
  return (
    <div>
      <div style={{ fontFamily: 'Cinzel, serif', fontSize: 11, color: '#c8a020', letterSpacing: 3, marginBottom: 16, textAlign: 'center' }}>✦ CHRONICLES OF VALOR ✦</div>
      {[...state.completedQuests].reverse().map((q, i) => (
        <div key={i} style={{ background: 'linear-gradient(160deg, #1c2333aa, #141b28aa)', border: '1px solid #c8a02022', borderRadius: 4, padding: '10px 16px', marginBottom: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div style={{ fontFamily: 'Cinzel, serif', fontSize: 13, color: '#c8a020' }}>⚔️ {q.title}</div>
            <div style={{ fontFamily: 'Crimson Text, serif', fontSize: 12, color: '#6a5a4a', fontStyle: 'italic' }}>
              {new Date(q.completedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
            </div>
          </div>
          <div style={{ fontFamily: 'Cinzel, serif', fontSize: 13, color: '#1eff00' }}>+{q.xpGained} XP</div>
        </div>
      ))}
    </div>
  );
}

function AppInner() {
  const { state } = useGame();
  const [tab, setTab] = useState('quests');
  const [showAdd, setShowAdd] = useState(false);
  const { level, currentXP, nextLevelXP } = levelFromXP(state.character.totalXP);
  const cls = CLASSES[state.character.class];

  useAchievementChecker();

  return (
    <div style={{ minHeight: '100vh', padding: '16px' }}>
      {/* Header */}
      <div style={{
        maxWidth: 980, margin: '0 auto 12px',
        background: 'linear-gradient(180deg, #1c2333 0%, #0f1520 100%)',
        border: '1px solid #c8a02044', borderRadius: 4,
        padding: '12px 16px',
        boxShadow: '0 4px 20px rgba(0,0,0,0.6), inset 0 1px 0 rgba(200,160,32,0.1)',
      }}>
        {/* Top row */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 8 }}>
          <div style={{ flexShrink: 0 }}>
            <div style={{ fontFamily: 'Cinzel, serif', fontSize: 16, color: '#c8a020', fontWeight: 700 }}>⚔ Quest Journal</div>
            <div style={{ fontFamily: 'Crimson Text, serif', fontSize: 11, color: '#a08050' }}>
              <span style={{ color: cls?.color }}>{state.character.name}</span> · {cls?.label} · Lvl {level}
            </div>
          </div>

          {/* XP bar — center */}
          <div style={{ flex: 1 }}>
            <div className="xp-bar">
              <div className="xp-bar-fill" style={{ width: `${(currentXP / nextLevelXP) * 100}%` }} />
              <div className="xp-bar-text">{currentXP} / {nextLevelXP} XP</div>
            </div>
          </div>

          {/* Stats */}
          <div style={{ display: 'flex', gap: 14, fontFamily: 'Cinzel, serif', fontSize: 11, color: '#a08050', flexShrink: 0 }}>
            <span>🔥 <span style={{ color: '#ff8000' }}>{state.character.streak}d</span></span>
            <span>⭐ <span style={{ color: '#1eff00' }}>{state.character.totalXP}</span></span>
            <span>💰 <span style={{ color: '#ffd100' }}>{state.character.gold}g</span></span>
          </div>

          {/* Minimap */}
          <div style={{ flexShrink: 0 }}>
            <Minimap activeTab={tab} />
          </div>
        </div>

        {/* Buff bar */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, minHeight: 20 }}>
          <div style={{ fontFamily: 'Cinzel, serif', fontSize: 9, color: '#4a5a6a', letterSpacing: 1 }}>BUFFS</div>
          <BuffBar />
        </div>
      </div>

      {/* Main frame */}
      <div style={{
        maxWidth: 980, margin: '0 auto',
        background: 'linear-gradient(160deg, #1c2333 0%, #0f1520 100%)',
        border: '1px solid #c8a02066', borderRadius: 4,
        boxShadow: '0 0 0 1px #0a0e14, 0 20px 60px rgba(0,0,0,0.7)',
        overflow: 'hidden',
      }}>
        {/* Tabs */}
        <div style={{ display: 'flex', background: '#0a0e14', borderBottom: '1px solid #c8a02033' }}>
          {TABS.map(t => (
            <button key={t.id} onClick={() => setTab(t.id)} style={{
              flex: 1, padding: '10px 6px', border: 'none', cursor: 'pointer',
              background: tab === t.id ? 'linear-gradient(180deg, #2a3a5c 0%, #1a2540 100%)' : 'transparent',
              color: tab === t.id ? '#c8a020' : '#6a5a4a',
              fontFamily: 'Cinzel, serif', fontSize: 10,
              borderBottom: tab === t.id ? '2px solid #c8a020' : '2px solid transparent',
              borderTop: tab === t.id ? '1px solid #c8a02066' : '1px solid transparent',
              letterSpacing: 1, transition: 'all 0.15s',
            }}>
              <span style={{ display: 'block', fontSize: 16, marginBottom: 2 }}>{t.icon}</span>
              {t.label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div style={{ padding: '20px 18px', minHeight: 520 }}>
          <AnimatePresence mode="wait">
            <motion.div key={tab} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.15 }}>
              {tab === 'quests' && (
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                    <div style={{ fontFamily: 'Cinzel, serif', fontSize: 11, color: '#c8a020', letterSpacing: 3 }}>
                      ACTIVE QUESTS ({state.quests.length})
                    </div>
                    <motion.button whileHover={{ borderColor: '#ffd100', color: '#ffd100' }} whileTap={{ scale: 0.96 }} onClick={() => setShowAdd(true)} className="wow-btn">
                      + Accept New Quest
                    </motion.button>
                  </div>
                  {state.quests.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: 60, color: '#3a3028', fontStyle: 'italic', fontFamily: 'Crimson Text, serif', fontSize: 16 }}>
                      The quest board is empty, hero.
                    </div>
                  ) : (
                    <AnimatePresence>{state.quests.map(q => <QuestCard key={q.id} quest={q} />)}</AnimatePresence>
                  )}
                </div>
              )}
              {tab === 'character'  && <CharacterSheet />}
              {tab === 'equipment'  && <Equipment />}
              {tab === 'log'        && <Chronicles />}
              {tab === 'rewards'    && <RewardsTab />}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      <AnimatePresence>
        {showAdd && <AddQuestModal onClose={() => setShowAdd(false)} />}
        {state.levelUpData && <LevelUpOverlay />}
      </AnimatePresence>

      <RewardChest />
      <AchievementToast />
      <FloatingXP />
    </div>
  );
}

export default function App() {
  return <GameProvider><AppInner /></GameProvider>;
}
