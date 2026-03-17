import { createContext, useContext, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import icons from '../utils/icons';

const Icons = icons;

const ToastContext = createContext();

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
};

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = 'info', duration = 4000) => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    
    setTimeout(() => {
      setToasts((prev) => prev.filter((toast) => toast.id !== id));
    }, duration);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  const success = useCallback((message) => addToast(message, 'success'), [addToast]);
  const error = useCallback((message) => addToast(message, 'error'), [addToast]);
  const warning = useCallback((message) => addToast(message, 'warning'), [addToast]);
  const info = useCallback((message) => addToast(message, 'info'), [addToast]);

  return (
    <ToastContext.Provider value={{ toasts, success, error, warning, info, removeToast }}>
      {children}
      <ToastContainer toasts={toasts} removeToast={removeToast} />
    </ToastContext.Provider>
  );
};

const ToastContainer = ({ toasts, removeToast }) => {
  const getIcon = (type) => {
    switch (type) {
      case 'success': return <Icons.Check className="w-5 h-5" />;
      case 'error': return <Icons.Shield className="w-5 h-5" />;
      case 'warning': return <Icons.Alert className="w-5 h-5" />;
      default: return <Icons.Info className="w-5 h-5" />;
    }
  };

  const getTypeStyles = (type) => {
    switch (type) {
      case 'success':
        return 'bg-slate-900 border-emerald-500/50 text-emerald-400 shadow-emerald-900/20';
      case 'error':
        return 'bg-slate-900 border-rose-500/50 text-rose-400 shadow-rose-900/20';
      case 'warning':
        return 'bg-slate-900 border-amber-500/50 text-amber-400 shadow-amber-900/20';
      default:
        return 'bg-slate-900 border-blue-500/50 text-blue-400 shadow-blue-900/20';
    }
  };

  return (
    <div className="fixed bottom-10 right-10 z-[1000] flex flex-col gap-4 max-w-md w-full pointer-events-none">
      <AnimatePresence mode="popLayout">
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            layout
            initial={{ opacity: 0, x: 100, scale: 0.9, filter: 'blur(10px)' }}
            animate={{ opacity: 1, x: 0, scale: 1, filter: 'blur(0px)' }}
            exit={{ opacity: 0, scale: 0.9, x: 50, filter: 'blur(10px)' }}
            className={`pointer-events-auto flex items-center gap-4 px-6 py-5 rounded-[1.5rem] border backdrop-blur-xl shadow-2xl ${getTypeStyles(toast.type)}`}
          >
            <div className={`p-2 rounded-xl bg-white/5`}>
              {getIcon(toast.type)}
            </div>
            
            <div className="flex-1">
              <p className="text-[10px] font-black uppercase tracking-[0.2em] opacity-50 mb-0.5">System Alert</p>
              <p className="text-sm font-bold text-white tracking-tight">{toast.message}</p>
            </div>

            <button
              onClick={() => removeToast(toast.id)}
              className="p-2 hover:bg-white/10 rounded-xl transition-standard group"
            >
              <Icons.Close className="w-4 h-4 text-white/40 group-hover:text-white" />
            </button>
            
            {/* Progress bar timer */}
            <motion.div 
               initial={{ width: "100%" }}
               animate={{ width: "0%" }}
               transition={{ duration: 4, ease: "linear" }}
               className={`absolute bottom-0 left-0 h-1 rounded-full opacity-30 ${
                 toast.type === 'success' ? 'bg-emerald-500' : 
                 toast.type === 'error' ? 'bg-rose-500' : 
                 toast.type === 'warning' ? 'bg-amber-500' : 'bg-blue-500'
               }`}
            />
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};

export default ToastContext;
