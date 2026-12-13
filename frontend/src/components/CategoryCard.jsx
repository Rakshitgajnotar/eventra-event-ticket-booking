import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { getCategoryStyle } from '../utils/formatters';

export function CategoryCard({ name, subtitle, icon: Icon, count, onClick }) {
  const style = getCategoryStyle(name);

  return (
    <motion.button
      type="button"
      whileHover={{ y: -4 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-sm transition-all duration-300 hover:border-violet-300 hover:shadow-glow"
    >
      <div
        className={`pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full bg-gradient-to-br ${style.glow} blur-2xl opacity-80 transition-opacity group-hover:opacity-100`}
      />
      <div className="flex items-start justify-between">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-violet-700 group-hover:bg-violet-50 group-hover:border-violet-200 transition-colors">
          <Icon className="h-5 w-5" />
        </div>
        <ArrowUpRight className="h-4 w-4 text-slate-400 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-violet-700" />
      </div>
      <div className="mt-6">
        <h3 className="font-display text-base font-bold text-slate-900">{name}</h3>
        <p className="mt-1 text-xs text-slate-500">
          {subtitle || (count !== undefined ? `${count} curated experiences` : 'Explore category')}
        </p>
      </div>
    </motion.button>
  );
}
