import { motion } from 'framer-motion';
import { useGame } from '../context/GameContext';
import { levelFromXP, calcHP, calcMP, CLASSES, CATEGORIES } from '../data/gameEngine';

function StatBar({ label, value, max = 100, color, icon }) {
  return (
    <div style={{ marginBottom: 12 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 3 }}>
        <span style={{ fontFamily: 'Cinzel, serif', fontSize: 11, color: '#a08050' }}>{icon} {label}</span>
        <span style={{ fontFamily: 'Cinzel, serif', fontSize: 11, color }}>{value}</span>
      </div>
      <div style={{ background: '#0a0e14', border: '1px solid #2a3a20', borderRadius: 0, height: 8, overflow: 'hidden' }}>
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${(value / max) * 100}%` }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          style={{ height: '100%', background: `linear-gradient(90deg, ${color}88, ${color})` }}
        />
      </div>
    </div>
  );
}

export default function CharacterSheet() {
  const { state } = useGame();
  const { character } = state;
  const { level, currentXP, nextLevelXP } = levelFromXP(character.totalXP);
  const cls = CLASSES[character.class];
  const hp = calcHP(character.stats.vitality);
  const mp = calcMP(character.stats.wisdom);

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '240px 1fr', gap: 16 }}>
      {/* Character portrait */}
      <div style={{
        background: 'linear-gradient(160deg, #1c2333, #0f1520)',
        border: '1px solid #c8a02044',
        borderRadius: 4, padding: 20, textAlign: 'center',
      }}>
        <div style={{ fontSize: 64, marginBottom: 8, filter: `drop-shadow(0 0 12px ${cls?.color || '#c8a020'})` }}>
          {cls?.icon || '⚔️'}
        </div>
        <div style={{ fontFamily: 'Cinzel, serif', fontSize: 18, color: cls?.color || '#c8a020', marginBottom: 2 }}>
          {character.name}
        </div>
        <div style={{ fontFamily: 'Crimson Text, serif', fontSize: 13, color: '#a08050', fontStyle: 'italic', marginBottom: 12 }}>
          {character.title}
        </div>
        <div style={{
          fontFamily: 'Cinzel, serif', fontSize: 10, letterSpacing: 2,
          color: '#c8a020', marginBottom: 16,
        }}>
          {cls?.label?.toUpperCase()} · LEVEL {level}
        </div>

        {/* HP / Mana bars */}
        <div style={{ marginBottom: 4 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, fontFamily: 'Cinzel, serif', color: '#a08050', marginBottom: 2 }}>
            <span>❤ Health</span><span style={{ color: '#ff4444' }}>{hp}</span>
          </div>
          <div style={{ background: '#0a0e14', border: '1px solid #3a1a1a', height: 10, overflow: 'hidden' }}>
            <div style={{ height: '100%', width: `${Math.min(100, (hp / 600) * 100)}%`, background: 'linear-gradient(90deg, #aa0000, #ff4444)' }} />
          </div>
        </div>
        <div style={{ marginBottom: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, fontFamily: 'Cinzel, serif', color: '#a08050', marginBottom: 2 }}>
            <span>💙 Mana</span><span style={{ color: '#4444ff' }}>{mp}</span>
          </div>
          <div style={{ background: '#0a0e14', border: '1px solid #1a1a3a', height: 10, overflow: 'hidden' }}>
            <div style={{ height: '100%', width: `${Math.min(100, (mp / 350) * 100)}%`, background: 'linear-gradient(90deg, #0000aa, #4444ff)' }} />
          </div>
        </div>

        {/* Stats block */}
        <div style={{ borderTop: '1px solid #c8a02022', paddingTop: 12, textAlign: 'left' }}>
          {[
            ['🔥 Streak', `${character.streak} days`, '#ff8000'],
            ['⚔ Quests', character.questsCompleted, '#c8a020'],
            ['💰 Gold', character.gold, '#ffd100'],
            ['💎 Talents', character.talentPoints, '#a335ee'],
          ].map(([label, val, color]) => (
            <div key={label} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontFamily: 'Cinzel, serif', fontSize: 11 }}>
              <span style={{ color: '#a08050' }}>{label}</span>
              <span style={{ color }}>{val}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Right panel */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {/* XP */}
        <div style={{
          background: 'linear-gradient(160deg, #1c2333, #0f1520)',
          border: '1px solid #c8a02044',
          borderRadius: 4, padding: 16,
        }}>
          <div style={{ fontFamily: 'Cinzel, serif', fontSize: 11, color: '#c8a020', letterSpacing: 2, marginBottom: 8 }}>
            ✦ EXPERIENCE
          </div>
          <div className="xp-bar" style={{ height: 16 }}>
            <div className="xp-bar-fill" style={{ width: `${(currentXP / nextLevelXP) * 100}%` }} />
            <div className="xp-bar-text">{currentXP} / {nextLevelXP} XP to Level {level + 1}</div>
          </div>
        </div>

        {/* Primary stats */}
        <div style={{
          background: 'linear-gradient(160deg, #1c2333, #0f1520)',
          border: '1px solid #c8a02044',
          borderRadius: 4, padding: 16, flex: 1,
        }}>
          <div style={{ fontFamily: 'Cinzel, serif', fontSize: 11, color: '#c8a020', letterSpacing: 2, marginBottom: 16 }}>
            ✦ ATTRIBUTES
          </div>
          <StatBar label="Vitality" icon="❤️" value={character.stats.vitality} color="#ff4444" />
          <StatBar label="Wisdom" icon="🔮" value={character.stats.wisdom} color="#69ccf0" />
          <StatBar label="Fortune" icon="💰" value={character.stats.fortune} color="#ffd100" />
          <StatBar label="Charisma" icon="🤝" value={character.stats.charisma} color="#f58cba" />
        </div>

        {/* Category progress */}
        <div style={{
          background: 'linear-gradient(160deg, #1c2333, #0f1520)',
          border: '1px solid #c8a02044',
          borderRadius: 4, padding: 16,
        }}>
          <div style={{ fontFamily: 'Cinzel, serif', fontSize: 11, color: '#c8a020', letterSpacing: 2, marginBottom: 12 }}>
            ✦ QUEST MASTERY
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            {Object.entries(CATEGORIES).map(([k, v]) => (
              <div key={k} style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'Cinzel, serif', fontSize: 11 }}>
                <span style={{ color: v.color }}>{v.icon} {v.label}</span>
                <span style={{ color: '#a08050' }}>{character.categoryCount?.[k] || 0} quests</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
