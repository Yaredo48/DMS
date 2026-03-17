import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import api from '../services/api';
import icons from '../utils/icons';

const Icons = icons;

const Profile = () => {
  const { user, logout } = useAuth();
  const { success, error: showError } = useToast();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: user?.name || '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (formData.newPassword && formData.newPassword !== formData.confirmPassword) {
      showError('Security breach: New passwords do not match');
      return;
    }

    setLoading(true);
    try {
      const updateData = { name: formData.name };
      if (formData.newPassword) {
        updateData.currentPassword = formData.currentPassword;
        updateData.newPassword = formData.newPassword;
      }
      
      await api.put('/auth/profile', updateData);
      success('User identity updated successfully');
      setIsEditing(false);
      setFormData({ ...formData, currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      showError(err.response?.data?.message || 'Failed to update identity ledger');
    } finally {
      setLoading(false);
    }
  };

  const getRoleBadge = (role) => {
    switch (role) {
      case 'director': return 'bg-purple-600 text-white';
      case 'division_head': return 'bg-blue-600 text-white';
      case 'professional': return 'bg-emerald-600 text-white';
      default: return 'bg-slate-600 text-white';
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-10">
      {/* Premium Profile Header */}
      <div className="card bg-slate-900 p-12 overflow-hidden border-0 shadow-2xl shadow-slate-900/10 relative text-white rounded-[3rem]">
        <div className="absolute inset-0 gradient-mesh opacity-20"></div>
        
        <div className="relative z-10 flex flex-col md:flex-row items-center gap-10">
          <div className="relative">
            <div className="w-32 h-32 rounded-[2.5rem] bg-gradient-to-br from-blue-500 to-indigo-600 p-1.5 shadow-2xl">
              <div className="w-full h-full rounded-[2.2rem] bg-slate-900 flex items-center justify-center text-4xl font-black italic">
                {user?.name?.charAt(0) || '?'}
              </div>
            </div>
            <div className="absolute -bottom-2 -right-2 w-10 h-10 bg-white rounded-2xl flex items-center justify-center shadow-xl">
              <Icons.Shield className="w-5 h-5 text-blue-600" />
            </div>
          </div>

          <div className="text-center md:text-left space-y-4">
            <div className="flex flex-col md:flex-row items-center gap-4">
              <h1 className="text-4xl font-black tracking-tight">{user?.name}</h1>
              <span className={`px-4 py-1.5 rounded-xl font-black text-[10px] uppercase tracking-widest ${getRoleBadge(user?.role)}`}>
                {user?.role?.replace('_', ' ')}
              </span>
            </div>
            <p className="text-slate-400 font-bold text-sm tracking-widest uppercase flex items-center justify-center md:justify-start gap-2">
              <Icons.Mail className="w-4 h-4" />
              {user?.email}
            </p>
          </div>

          <div className="md:ml-auto">
            {!isEditing && (
              <button
                onClick={() => setIsEditing(true)}
                className="px-8 py-4 bg-white text-slate-900 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-blue-50 transition-standard shadow-xl active:scale-95"
              >
                Configure Identity
              </button>
            )}
          </div>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {!isEditing ? (
          <motion.div 
            key="display"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="grid grid-cols-1 md:grid-cols-2 gap-8"
          >
            {/* Professional Metadata */}
            <div className="card bg-white p-10 border-0 shadow-xl shadow-slate-900/5 space-y-8">
              <h2 className="text-xl font-black text-slate-900 tracking-tight flex items-center gap-3">
                <span className="w-1.5 h-6 bg-blue-600 rounded-full"></span>
                Node Metadata
              </h2>

              <div className="space-y-6">
                <div className="flex items-center gap-4 p-5 bg-slate-50 rounded-2xl">
                  <div className="w-12 h-12 rounded-xl bg-white flex items-center justify-center shadow-sm">
                    <Icons.Divisions className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Division Alignment</p>
                    <p className="font-bold text-slate-800">{user?.division?.name || 'Central Intelligence'}</p>
                  </div>
                </div>

                <div className="flex items-center gap-4 p-5 bg-slate-50 rounded-2xl">
                  <div className="w-12 h-12 rounded-xl bg-white flex items-center justify-center shadow-sm">
                    <Icons.Calendar className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Commission Date</p>
                    <p className="font-bold text-slate-800">
                       {user?.createdAt ? format(new Date(user.createdAt), 'MMMM dd, yyyy') : 'N/A'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4 p-5 bg-slate-50 rounded-2xl">
                  <div className="w-12 h-12 rounded-xl bg-white flex items-center justify-center shadow-sm">
                    <Icons.Shield className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Security ID</p>
                    <p className="font-mono text-xs text-slate-500 break-all">{user?._id}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Account Management */}
            <div className="card bg-white p-10 border-0 shadow-xl shadow-slate-900/5 space-y-8">
              <h2 className="text-xl font-black text-slate-900 tracking-tight flex items-center gap-3">
                <span className="w-1.5 h-6 bg-rose-600 rounded-full"></span>
                Protocol Control
              </h2>

              <div className="space-y-6">
                <p className="text-slate-400 font-medium text-sm leading-relaxed">
                  Manage your active session and security protocols. Terminate current session or update authentication keys.
                </p>

                <div className="pt-4 space-y-4">
                   <button
                    onClick={logout}
                    className="w-full py-5 bg-rose-50 text-rose-600 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-rose-600 hover:text-white transition-standard shadow-sm active:scale-95 flex items-center justify-center gap-3"
                  >
                    <Icons.Logout className="w-5 h-5" />
                    Terminate Session
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div 
            key="edit"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="card bg-white p-10 border-0 shadow-2xl shadow-slate-900/10"
          >
            <form onSubmit={handleSubmit} className="space-y-10">
              <div className="flex items-center justify-between mb-2">
                <h2 className="text-2xl font-black text-slate-900 tracking-tight">Identity Overwrite</h2>
                <Icons.Edit className="w-6 h-6 text-slate-200" />
              </div>

              <div className="space-y-8">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Full Identification Name</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full bg-slate-50 border-0 p-5 rounded-2xl text-lg font-bold text-slate-900 focus:ring-2 focus:ring-blue-500/10 transition-standard"
                    required
                  />
                </div>

                <div className="pt-8 border-t border-slate-50">
                  <h4 className="text-[10px] font-black text-blue-600 uppercase tracking-widest mb-8">Security Protocol Update</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="md:col-span-2 space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Current Validation Key</label>
                      <input
                        type="password"
                        value={formData.currentPassword}
                        onChange={(e) => setFormData({ ...formData, currentPassword: e.target.value })}
                        className="w-full bg-slate-50 border-0 p-5 rounded-2xl font-bold text-slate-900 focus:ring-2 focus:ring-blue-500/10 transition-standard"
                        placeholder="••••••••"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">New Security Key</label>
                      <input
                        type="password"
                        value={formData.newPassword}
                        onChange={(e) => setFormData({ ...formData, newPassword: e.target.value })}
                        className="w-full bg-slate-50 border-0 p-5 rounded-2xl font-bold text-slate-900 focus:ring-2 focus:ring-blue-500/10 transition-standard"
                        placeholder="••••••••"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Confirm New Key</label>
                      <input
                        type="password"
                        value={formData.confirmPassword}
                        onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                        className="w-full bg-slate-50 border-0 p-5 rounded-2xl font-bold text-slate-900 focus:ring-2 focus:ring-blue-500/10 transition-standard"
                        placeholder="••••••••"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex gap-4 pt-4">
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="flex-1 py-5 rounded-2xl bg-slate-100 text-slate-500 font-black text-xs uppercase tracking-widest hover:bg-slate-200 transition-standard"
                >
                  Abort Update
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-[2] py-5 rounded-2xl bg-slate-900 text-white font-black text-xs uppercase tracking-widest hover:bg-black transition-standard shadow-xl disabled:opacity-50"
                >
                  {loading ? 'Processing...' : 'Sync Identity'}
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Profile;
