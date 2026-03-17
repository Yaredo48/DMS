import { motion } from 'framer-motion';

const Loading = ({ size = 'md', text = 'Initialising...' }) => {
  const sizeClasses = {
    sm: 'w-8 h-8',
    md: 'w-16 h-16',
    lg: 'w-24 h-24',
  };

  return (
    <div className="flex flex-col items-center justify-center py-20 min-h-[400px]">
      <div className={`${sizeClasses[size]} relative`}>
        {/* Animated Rings */}
        <motion.div
           animate={{ rotate: 360 }}
           transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
           className="absolute inset-0 border-[6px] border-slate-100 rounded-[2rem]"
        />
        <motion.div
           animate={{ rotate: -360 }}
           transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
           className="absolute inset-2 border-[6px] border-transparent border-t-blue-600 rounded-[1.5rem]"
        />
        <motion.div
           animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.6, 0.3] }}
           transition={{ duration: 2, repeat: Infinity }}
           className="absolute inset-0 bg-blue-500/10 rounded-[2rem] blur-xl"
        />
      </div>
      
      {text && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-12 space-y-2 text-center"
        >
          <p className="text-sm font-black text-slate-900 uppercase tracking-[0.3em] font-mono italic">
            {text}
          </p>
          <div className="flex gap-1 justify-center">
            {[0, 1, 2].map(i => (
              <motion.div
                 key={i}
                 animate={{ opacity: [0, 1, 0] }}
                 transition={{ duration: 1, repeat: Infinity, delay: i * 0.2 }}
                 className="w-1 h-1 bg-blue-600 rounded-full"
              />
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
};

export default Loading;
