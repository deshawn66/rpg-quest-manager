import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGame } from '../context/GameContext';

export default function FloatingXP() {
  const { state } = useGame();
  const [numbers, setNumbers] = useState([]);

  useEffect(() => {
    if (state.notification?.type === 'xp') {
      const id = Date.now();
      const xpText = state.notification.text;
      const isLegendary = xpText.includes('500') || parseInt(xpText) >= 500;
      const isEpic = parseInt(xpText) >= 200;
      const isBonus = parseInt(xpText) > 100;
      const color = isLegendary ? '#ff8000' : isEpic ? '#a335ee' : isBonus ? '#ffd100' : '#1eff00';

      setNumbers(prev => [...prev, { id, text: xpText, color, x: 40 + Math.random() * 60 }]);
      setTimeout(() => setNumbers(prev => prev.filter(n => n.id !== id)), 1400);
    }
  }, [state.notification]);

  return (
    <div style={{ position: 'fixed', bottom: '15%', right: '5%', pointerEvents: 'none', zIndex: 500 }}>
      <AnimatePresence>
        {numbers.map(n => (
          <motion.div
            key={n.id}
            initial={{ opacity: 1, y: 0, x: n.x, scale: 1 }}
            animate={{ opacity: 0, y: -80, x: n.x, scale: 1.2 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.2, ease: 'easeOut' }}
            style={{
              position: 'absolute',
              fontFamily: 'Cinzel, serif',
              fontSize: 20,
              fontWeight: 700,
              color: n.color,
              textShadow: `0 0 10px ${n.color}, 1px 1px 0 #000, -1px -1px 0 #000`,
              whiteSpace: 'nowrap',
              letterSpacing: 1,
            }}
          >
            {n.text}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
