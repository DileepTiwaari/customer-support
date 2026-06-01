import { motion } from 'framer-motion';

export function Waveform({ active }) {
  return (
    <div className="flex h-12 items-center justify-center gap-1.5">
      {Array.from({ length: 22 }).map((_, index) => (
        <motion.span
          key={index}
          animate={{ height: active ? [8, 16 + (index % 7) * 5, 10] : 8 }}
          transition={{ repeat: Infinity, duration: 0.7 + index * 0.025 }}
          className="w-1 rounded-full bg-cyan/80"
        />
      ))}
    </div>
  );
}
