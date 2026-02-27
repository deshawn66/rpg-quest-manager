import { motion, AnimatePresence } from 'framer-motion';
import { useGame } from '../context/GameContext';

const QUALITY_COLORS = {
  common: '#ffffff',
  uncommon: '#1eff00',
  rare: '#0070ff',
  epic: '#a335ee',
  legendary: '#ff8000',
};

const QUALITY_GLOW = {
  common: '#ffffff44',
  uncommon: '#1eff0044',
  rare: '#0070ff44',
  epic: '#a335ee44',
  legendary: '#ff800044',
};

export default function RewardChest() {
  const { state, dispatch } = useGame();
  const { pendingReward } = state;
  if (!pendingReward) return null;

  const { reward, tier } = pendingReward;
  const color = tier ? QUALITY_COLORS[tier] : '#9d9d9d';
  const glow = tier ? QUALITY_GLOW[tier] : '#9d9d9d22';

  const dismiss = () => dispatch({ type: 'CLEAR_REWARD' });

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        style={{
          position: 'fixed', inset: 0,
          background: 'rgba(0,0,0,0.88)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          zIndex: 1000,
        }}
        onClick={dismiss}
      >
        {reward ? (
          <motion.div
            initial={{ scale: 0.6, y: 40, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.8, opacity: 0 }}
            transition={{ type: 'spring', bounce: 0.4, delay: 0.1 }}
            onClick={e => e.stopPropagation()}
            style={{
              background: 'linear-gradient(160deg, #1c2333, #0f1520)',
              border: `2px solid ${color}`,
              borderRadius: 4,
              padding: '32px 40px',
              minWidth: 360,
              textAlign: 'center',
              boxShadow: `0 0 40px ${glow}, 0 0 80px ${glow}, 0 20px 60px rgba(0,0,0,0.8)`,
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            {/* Beam of light effect */}
            <motion.div
              initial={{ opacity: 0, scaleY: 0 }}
              animate={{ opacity: [0, 0.3, 0], scaleY: [0, 1, 1] }}
              transition={{ duration: 1.5, delay: 0.3 }}
              style={{
                position: 'absolute', top: 0, left: '50%',
                transform: 'translateX(-50%)',
                width: 2, height: '100%',
                background: `linear-gradient(180deg, ${color}, transparent)`,
                transformOrigin: 'top',
              }}
            />

            {/* Item icon */}
            <motion.div
              animate={{ y: [0, -8, 0] }}
              transition={{ repeat: Infinity, duration: 2.5, ease: 'easeInOut' }}
              style={{ fontSize: 64, marginBottom: 16, filter: `drop-shadow(0 0 16px ${color})` }}
            >
              {reward.emoji}
            </motion.div>

            {/* Quality label */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
              style={{
                fontFamily: 'Cinzel, serif', fontSize: 11,
                color: color, letterSpacing: 3,
                textTransform: 'uppercase', marginBottom: 6,
                textShadow: `0 0 10px ${color}`,
              }}
            >
              {tier?.toUpperCase()} REWARD UNLOCKED
            </motion.div>

            {/* Item name — WoW item color */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              style={{
                fontFamily: 'Cinzel, serif', fontSize: 20,
                color: color, marginBottom: 8, fontWeight: 600,
                textShadow: `0 0 15px ${color}88`,
                animation: tier === 'legendary' ? 'legendary-glow 2s ease-in-out infinite' : 'none',
              }}
            >
              {reward.title}
            </motion.div>

            {/* Description */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.7 }}
              style={{
                fontFamily: 'Crimson Text, serif', fontSize: 14,
                color: '#a08878', fontStyle: 'italic', marginBottom: 24, lineHeight: 1.5,
              }}
            >
              {reward.desc}
            </motion.div>

            {/* Claim button */}
            <motion.button
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.9 }}
              whileHover={{ borderColor: '#ffd100', color: '#ffd100' }}
              whileTap={{ scale: 0.96 }}
              onClick={dismiss}
              className="wow-btn"
              style={{ width: '100%', fontSize: 13, padding: '10px', letterSpacing: 2 }}
            >
              ⚔ CLAIM REWARD
            </motion.button>
          </motion.div>
        ) : (
          /* No reward — WoW "nothing" chest */
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', bounce: 0.3 }}
            onClick={e => e.stopPropagation()}
            style={{
              background: 'linear-gradient(160deg, #1c2333, #0f1520)',
              border: '2px solid #3a3a3a',
              borderRadius: 4, padding: '32px 40px',
              textAlign: 'center', minWidth: 320,
            }}
          >
            <div style={{ fontSize: 48, marginBottom: 12, filter: 'grayscale(1) brightness(0.6)' }}>📦</div>
            <div style={{ fontFamily: 'Cinzel, serif', fontSize: 14, color: '#9d9d9d', marginBottom: 8 }}>
              The chest is empty.
            </div>
            <div style={{ fontFamily: 'Crimson Text, serif', fontSize: 13, color: '#6a5a4a', fontStyle: 'italic', marginBottom: 20 }}>
              The fates were not generous... but your XP is eternal.
            </div>
            <button onClick={dismiss} className="wow-btn" style={{ opacity: 0.7 }}>
              Press On
            </button>
          </motion.div>
        )}
      </motion.div>
    </AnimatePresence>
  );
}
