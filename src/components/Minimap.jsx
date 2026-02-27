import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

const ZONE_NAMES = {
  quests:    'The Quest Board',
  character: 'Hall of Champions',
  log:       'Hall of Chronicles',
  rewards:   'The Treasure Vault',
  equipment: 'The Armory',
};

export default function Minimap({ activeTab }) {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  const hh = time.getHours().toString().padStart(2, '0');
  const mm = time.getMinutes().toString().padStart(2, '0');
  const zoneName = ZONE_NAMES[activeTab] || 'Unknown Zone';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
      {/* Circular map */}
      <div style={{
        width: 64, height: 64, borderRadius: '50%', overflow: 'hidden', position: 'relative',
        border: '3px solid #c8a020',
        boxShadow: '0 0 12px rgba(200,160,32,0.4), inset 0 0 20px rgba(0,0,0,0.5)',
      }}>
        {/* Map background — abstract terrain */}
        <div style={{
          position: 'absolute', inset: 0,
          background: `
            radial-gradient(ellipse at 30% 40%, #1a3a1a 0%, transparent 50%),
            radial-gradient(ellipse at 70% 60%, #1a2a3a 0%, transparent 50%),
            radial-gradient(ellipse at 50% 80%, #2a1a0a 0%, transparent 40%),
            linear-gradient(160deg, #0a1a0a, #0a0e14)
          `,
        }} />

        {/* Roads */}
        <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
          <path d="M 32 0 L 32 64" stroke="#2a2010" strokeWidth="1.5" strokeDasharray="3 2" />
          <path d="M 0 32 L 64 32" stroke="#2a2010" strokeWidth="1.5" strokeDasharray="3 2" />
          <path d="M 10 10 Q 32 32 54 54" stroke="#1a3010" strokeWidth="1" opacity="0.6" />
        </svg>

        {/* Compass markers */}
        {[['N', 32, 6], ['S', 32, 58], ['E', 58, 34], ['W', 6, 34]].map(([dir, x, y]) => (
          <div key={dir} style={{
            position: 'absolute', left: x, top: y, transform: 'translate(-50%, -50%)',
            fontFamily: 'Cinzel, serif', fontSize: 7, color: '#c8a02088',
            fontWeight: 700,
          }}>
            {dir}
          </div>
        ))}

        {/* Player dot — blinking */}
        <motion.div
          animate={{ opacity: [1, 0.2, 1], scale: [1, 1.4, 1] }}
          transition={{ repeat: Infinity, duration: 1.5 }}
          style={{
            position: 'absolute', left: '50%', top: '50%',
            transform: 'translate(-50%, -50%)',
            width: 6, height: 6, borderRadius: '50%',
            background: '#ffd100',
            boxShadow: '0 0 6px #ffd100',
          }}
        />

        {/* Points of interest */}
        <div style={{ position: 'absolute', left: 18, top: 20, width: 4, height: 4, borderRadius: '50%', background: '#1eff00', opacity: 0.7 }} />
        <div style={{ position: 'absolute', left: 44, top: 38, width: 4, height: 4, borderRadius: '50%', background: '#0070ff', opacity: 0.7 }} />
      </div>

      {/* Zone name */}
      <div style={{
        fontFamily: 'Cinzel, serif', fontSize: 8,
        color: '#c8a020', letterSpacing: 0.5, textAlign: 'center',
        maxWidth: 80, lineHeight: 1.2, whiteSpace: 'nowrap',
        overflow: 'hidden', textOverflow: 'ellipsis',
      }}>
        {zoneName}
      </div>

      {/* Clock */}
      <div style={{
        fontFamily: 'Cinzel, serif', fontSize: 10,
        color: '#6a5a4a', letterSpacing: 1,
        background: '#0a0e14', border: '1px solid #c8a02033',
        padding: '1px 6px', borderRadius: 2,
      }}>
        {hh}:{mm}
      </div>
    </div>
  );
}
