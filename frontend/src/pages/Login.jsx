import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';
import Icons from '../components/icons/IconLibrary';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login, isLoading } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Authentication failed. Please check your credentials.');
    }
  };

  return (
    <div className="min-h-screen flex bg-white font-['Plus_Jakarta_Sans']">
      {/* Visual Side */}
      <div className="hidden lg:flex lg:w-[55%] relative overflow-hidden bg-slate-900">
        <div className="absolute inset-0 gradient-mesh opacity-40"></div>
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent"></div>
        
        <div className="relative z-10 w-full flex flex-col justify-between p-16">
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-4"
          >
            <div className="w-12 h-12 rounded-2xl bg-white/10 backdrop-blur-xl border border-white/20 flex items-center justify-center">
              <Icons.Dashboard className="w-6 h-6 text-white" />
            </div>
            <span className="text-2xl font-black text-white tracking-tight">DMS.</span>
          </motion.div>

          <div className="max-w-xl">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <h2 className="text-6xl font-black text-white leading-[1.1] mb-8 tracking-tight">
                Empowering <br />
                <span className="text-blue-500">Directors</span> Everywhere.
              </h2>
              <p className="text-xl text-slate-400 leading-relaxed mb-10">
                The most sophisticated project management suite designed for modern leadership. Streamline workflows, track progress, and lead with confidence.
              </p>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="flex gap-8 border-t border-white/10 pt-10"
            >
              <div>
                <p className="text-2xl font-bold text-white mb-1">99.9%</p>
                <p className="text-sm text-slate-500 font-semibold uppercase tracking-widest">Efficiency</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-white mb-1">24/7</p>
                <p className="text-sm text-slate-500 font-semibold uppercase tracking-widest">Visibility</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-white mb-1">Zero</p>
                <p className="text-sm text-slate-500 font-semibold uppercase tracking-widest">Friction</p>
              </div>
            </motion.div>
          </div>

          <p className="text-slate-500 text-sm font-medium">
            © 2026 DMS International Systems. All rights reserved.
          </p>
        </div>
      </div>

      {/* Form Side */}
      <div className="flex-1 flex items-center justify-center p-8 lg:p-16 bg-slate-50">
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="w-full max-w-[440px]"
        >
          <div className="mb-12">
            <h1 className="text-4xl font-black text-slate-900 mb-3 tracking-tight">Welcome Back</h1>
            <p className="text-slate-500 font-medium">Enter your credentials to access the command center.</p>
          </div>

          {error && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="mb-8 p-4 rounded-2xl bg-rose-50 border border-rose-100 flex items-start gap-3"
            >
              <Icons.Error className="w-5 h-5 text-rose-500 mt-0.5" />
              <p className="text-sm text-rose-700 font-semibold leading-relaxed">{error}</p>
            </motion.div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Email Address</label>
              <div className="relative group">
                <Icons.Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-blue-600 transition-standard" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-white border-2 border-slate-100 pl-12 pr-4 py-4 rounded-2xl text-[15px] font-semibold text-slate-900 focus:outline-none focus:border-blue-600/20 focus:ring-4 focus:ring-blue-600/5 transition-standard"
                  placeholder="name@organization.com"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center ml-1">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Password</label>
                <button type="button" className="text-xs font-bold text-blue-600 hover:text-blue-700">Forgot?</button>
              </div>
              <div className="relative group">
                <Icons.Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-blue-600 transition-standard" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-white border-2 border-slate-100 pl-12 pr-4 py-4 rounded-2xl text-[15px] font-semibold text-slate-900 focus:outline-none focus:border-blue-600/20 focus:ring-4 focus:ring-blue-600/5 transition-standard"
                  placeholder="••••••••"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-4 px-6 bg-slate-900 hover:bg-black text-white rounded-2xl font-bold text-lg transition-standard shadow-xl shadow-slate-900/10 active:scale-[0.98] disabled:opacity-70 flex items-center justify-center gap-3"
            >
              {isLoading ? (
                <Icons.Loading className="w-6 h-6" />
              ) : (
                <>
                  Connect Now
                  <Icons.ChevronRight className="w-5 h-5" />
                </>
              )}
            </button>
          </form>

          {/* Demo Info */}
          <div className="mt-12 pt-8 border-t border-slate-200">
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center">
                  <Icons.Info className="w-4 h-4 text-blue-600" />
                </div>
                <h4 className="text-xs font-black text-slate-900 uppercase tracking-[0.1em]">Test Environments</h4>
              </div>
              <div className="space-y-2.5">
                {[
                  { role: 'Director', email: 'director@test.com' },
                  { role: 'Division head', email: 'divisionhead@test.com' },
                  { role: 'Professional', email: 'professional@test.com' }
                ].map((cred) => (
                  <div key={cred.role} className="flex items-center justify-between text-[13px] group">
                    <span className="text-slate-500 font-semibold">{cred.role}</span>
                    <span className="text-slate-900 font-bold bg-slate-50 px-3 py-1 rounded-lg border border-transparent group-hover:border-slate-200 transition-standard">
                      {cred.email}
                    </span>
                  </div>
                ))}
                <div className="flex items-center justify-between text-[13px] pt-1.5 border-t border-slate-50">
                  <span className="text-slate-500 font-semibold">Shared Password</span>
                  <span className="text-blue-600 font-black">password123</span>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Login;
