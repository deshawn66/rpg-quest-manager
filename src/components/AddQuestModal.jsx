import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGame } from '../context/GameContext';
import { CATEGORIES, DIFFICULTIES } from '../data/gameEngine';

export default function AddQuestModal({ onClose }) {
  const { dispatch } = useGame();
  const [form, setForm] = useState({
    title: '', desc: '', category: 'health', difficulty: 'medium',
    dueDate: '', recurrence: 'none',
  });
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const submit = () => {
    if (!form.title.trim()) return;
    dispatch({
      type: 'ADD_QUEST',
      payload: {
        id: `q-${Date.now()}`,
        ...form,
        dueDate: form.dueDate || null,
        recurrence: form.recurrence === 'none' ? null : form.recurrence,
        status: 'available',
        createdAt: Date.now(),
      }
    });
    onClose();
  };

  const inputStyle = {
    width: '100%',
    background: '#0a0e14',
    border: '1px solid #c8a02044',
    borderRadius: 2, padding: '8px 12px',
    fontFamily: 'Crimson Text, serif', fontSize: 15,
    color: '#f0e6c0', outline: 'none',
    boxSizing: 'border-box',
  };

  const labelStyle = {
    fontFamily: 'Cinzel, serif', fontSize: 10, color: '#c8a020',
    letterSpacing: 2, textTransform: 'uppercase',
    display: 'block', marginBottom: 4,
  };

  const diff = DIFFICULTIES[form.difficulty];

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 999,
        }}
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.88, y: 30, opacity: 0 }}
          animate={{ scale: 1, y: 0, opacity: 1 }}
          exit={{ scale: 0.88, opacity: 0 }}
          transition={{ type: 'spring', bounce: 0.3 }}
          style={{
            background: 'linear-gradient(160deg, #1c2333, #0f1520)',
            border: '2px solid #c8a020',
            borderRadius: 4, padding: 28, width: 460, maxWidth: '92vw',
            boxShadow: '0 0 40px rgba(200,160,32,0.15), 0 20px 60px rgba(0,0,0,0.8)',
          }}
          onClick={e => e.stopPropagation()}
        >
          <div style={{ fontFamily: 'Cinzel, serif', fontSize: 16, color: '#c8a020', marginBottom: 20, letterSpacing: 2, borderBottom: '1px solid #c8a02033', paddingBottom: 12 }}>
            ✦ ACCEPT NEW QUEST
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div>
              <label style={labelStyle}>Quest Title</label>
              <input style={inputStyle} placeholder="Name thy quest..." value={form.title} onChange={e => set('title', e.target.value)} />
            </div>
            <div>
              <label style={labelStyle}>Description</label>
              <textarea style={{ ...inputStyle, resize: 'vertical', minHeight: 60 }} placeholder="Quest details..." value={form.desc} onChange={e => set('desc', e.target.value)} />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div>
                <label style={labelStyle}>Category</label>
                <select style={inputStyle} value={form.category} onChange={e => set('category', e.target.value)}>
                  {Object.entries(CATEGORIES).map(([k, v]) => (
                    <option key={k} value={k}>{v.icon} {v.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label style={labelStyle}>Difficulty</label>
                <select style={{ ...inputStyle, color: diff?.color || '#f0e6c0' }} value={form.difficulty} onChange={e => set('difficulty', e.target.value)}>
                  {Object.entries(DIFFICULTIES).map(([k, v]) => (
                    <option key={k} value={k} style={{ color: v.color }}>{v.label} — {v.quality} ({v.xp} XP)</option>
                  ))}
                </select>
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div>
                <label style={labelStyle}>Due Date</label>
                <input type="date" style={inputStyle} value={form.dueDate} onChange={e => set('dueDate', e.target.value)} />
              </div>
              <div>
                <label style={labelStyle}>Recurrence</label>
                <select style={inputStyle} value={form.recurrence} onChange={e => set('recurrence', e.target.value)}>
                  {['none', 'daily', 'weekly', 'monthly'].map(r => (
                    <option key={r} value={r}>{r.charAt(0).toUpperCase() + r.slice(1)}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 10, marginTop: 20 }}>
            <motion.button
              whileHover={{ borderColor: '#ffd100', color: '#ffd100' }}
              whileTap={{ scale: 0.97 }}
              onClick={submit}
              className="wow-btn"
              style={{ flex: 1, fontSize: 13, padding: '10px', letterSpacing: 1 }}
            >
              ⚔ Accept Quest
            </motion.button>
            <button onClick={onClose} className="wow-btn" style={{ opacity: 0.6 }}>
              Decline
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
