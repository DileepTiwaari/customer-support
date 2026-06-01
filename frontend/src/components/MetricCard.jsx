import { motion } from 'framer-motion';

export function MetricCard({ icon: Icon, label, value, tone = 'cyan', detail }) {
  const tones = {
    cyan: 'text-cyan border-cyan/25',
    lime: 'text-lime border-lime/25',
    coral: 'text-coral border-coral/25',
    gold: 'text-gold border-gold/25',
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass rounded-lg p-4"
    >
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-white/45">{label}</p>
          <p className="mt-2 text-2xl font-semibold text-white">{value}</p>
        </div>
        <div className={`grid h-11 w-11 place-items-center rounded-lg border ${tones[tone]}`}>
          <Icon size={22} />
        </div>
      </div>
      {detail && <p className="mt-3 text-sm text-white/55">{detail}</p>}
    </motion.div>
  );
}
