import { motion } from 'framer-motion';
import icons from '../utils/icons';

const Icons = icons;

const EmptyState = ({ 
  icon = '📭', 
  title = 'No data found', 
  description = 'There are no operational nodes to display in this sector.',
  action = null 
}) => {
  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="flex flex-col items-center justify-center py-20 px-4 text-center"
    >
      <div className="relative mb-10">
        <motion.div
           animate={{ scale: [1, 1.1, 1], rotate: [0, 5, -5, 0] }}
           transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
           className="text-8xl relative z-10 filter drop-shadow-2xl"
        >
          {icon}
        </motion.div>
        <div className="absolute inset-0 bg-blue-100 rounded-full blur-3xl opacity-20 transform scale-150"></div>
      </div>

      <div className="space-y-4 max-w-md">
        <h3 className="text-3xl font-black text-slate-900 tracking-tight uppercase italic">{title}</h3>
        <p className="text-slate-400 font-bold text-sm leading-relaxed uppercase tracking-widest px-6">
          {description}
        </p>
      </div>

      {action && (
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={action.onClick}
          className="mt-12 px-10 py-5 bg-slate-900 text-white rounded-[1.5rem] font-black text-xs uppercase tracking-[0.2em] shadow-2xl shadow-slate-900/20 hover:bg-blue-600 transition-standard flex items-center gap-4"
        >
          <Icons.Plus className="w-5 h-5" />
          {action.label}
        </motion.button>
      )}
    </motion.div>
  );
};

export default EmptyState;
