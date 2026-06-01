import { motion } from 'framer-motion';

export function AvatarOrb({ speaking, emotion }) {
  const color = {
    angry: '#ff7a59',
    urgent: '#f6c85f',
    frustrated: '#f6c85f',
    happy: '#b7ff6a',
    neutral: '#40e0d0',
  }[emotion || 'neutral'];

  return (
    <div className="relative mx-auto grid h-44 w-44 place-items-center">
      <motion.div
        animate={{ scale: speaking ? [1, 1.08, 1] : [1, 1.03, 1] }}
        transition={{ repeat: Infinity, duration: speaking ? 0.9 : 2.6 }}
        className="absolute inset-0 rounded-full"
        style={{ background: `radial-gradient(circle, ${color}55, transparent 66%)` }}
      />
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ repeat: Infinity, duration: 9, ease: 'linear' }}
        className="absolute inset-4 rounded-full border border-dashed border-white/20"
      />
      <div className="glass scanline relative grid h-32 w-32 place-items-center rounded-full border border-white/15">
        <div className="grid h-20 w-20 place-items-center rounded-full bg-ink/70 shadow-glow">
          <motion.div
            animate={{ height: speaking ? [16, 34, 22, 38, 16] : 16 }}
            transition={{ repeat: Infinity, duration: 0.8 }}
            className="w-12 rounded-full"
            style={{ background: color }}
          />
        </div>
      </div>
    </div>
  );
}
