import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { getProfessionals, addProfessional, removeProfessional } from '../services/professionalService';
import { getDivisions } from '../services/divisionService';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Loading from '../components/Loading';
import EmptyState from '../components/EmptyState';
import icons from '../utils/icons';

const Icons = icons;

const Professionals = () => {
  const [professionals, setProfessionals] = useState([]);
  const [divisions, setDivisions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '', password: '', divisionId: '' });
  const { user } = useAuth();
  const { success, error: showError } = useToast();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [profRes, divRes] = await Promise.all([
        getProfessionals(),
        getDivisions(),
      ]);
      setProfessionals(profRes.data);
      setDivisions(divRes.data);
    } catch (err) {
      showError('Failed to sync talent network');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = () => {
    setFormData({ name: '', email: '', password: '', divisionId: user?.division?._id || '' });
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setFormData({ name: '', email: '', password: '', divisionId: '' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await addProfessional(formData);
      success('Professional node established successfully');
      handleCloseModal();
      fetchData();
    } catch (err) {
      showError(err.response?.data?.message || 'Failed to establish node');
    }
  };

  const handleRemove = async (id) => {
    try {
      await removeProfessional(id);
      success('Professional node decommissioned');
      fetchData();
    } catch (err) {
      showError('Failed to remove node');
    }
  };

  if (loading) return <Loading text="Mapping talent network..." />;

  return (
    <div className="space-y-10">
      {/* Premium Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 px-2">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="w-2 h-8 bg-blue-600 rounded-full"></span>
            <h1 className="text-4xl font-black text-slate-900 tracking-tight">Talent Network</h1>
          </div>
          <p className="text-slate-400 font-bold text-sm ml-4 border-l-2 border-slate-100 pl-4 uppercase tracking-widest">
            Strategic Human Capital Distribution
          </p>
        </div>
        
        {user?.role === 'division_head' && (
          <button
            onClick={handleOpenModal}
            className="group flex items-center gap-3 px-8 py-4 bg-slate-900 text-white rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-blue-600 transition-standard shadow-2xl shadow-slate-900/10 active:scale-95"
          >
            <Icons.Plus className="w-5 h-5 group-hover:rotate-90 transition-standard" />
            Establish Node
          </button>
        )}
      </div>

      {professionals.length === 0 ? (
        <EmptyState
          icon="👥"
          title="No operational nodes"
          description="The talent network is currently offline. Initialize professional nodes to begin operations."
          action={
            user?.role === 'division_head'
              ? { label: 'Establish Node', onClick: handleOpenModal }
              : null
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {professionals.map((prof, idx) => (
            <motion.div 
              key={prof._id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: idx * 0.05 }}
              className="card border-0 shadow-xl shadow-slate-900/5 hover:shadow-2xl hover:shadow-blue-900/10 transition-standard group p-8 bg-white"
            >
              <div className="flex items-center gap-6 mb-8">
                <div className="relative">
                  <div className="w-20 h-20 rounded-[1.8rem] bg-gradient-to-br from-blue-50 to-indigo-50 flex items-center justify-center text-blue-600 text-2xl font-black group-hover:from-blue-600 group-hover:to-indigo-700 group-hover:text-white transition-standard shadow-inner">
                    {prof.name?.charAt(0) || '?'}
                  </div>
                  <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-emerald-500 rounded-full border-4 border-white shadow-sm"></div>
                </div>
                <div>
                  <h3 className="text-xl font-black text-slate-900 group-hover:text-blue-700 transition-standard leading-tight mb-1">{prof.name}</h3>
                  <p className="text-slate-400 font-bold text-[10px] uppercase tracking-widest flex items-center gap-2">
                    <Icons.Mail className="w-3 h-3" />
                    {prof.email}
                  </p>
                </div>
              </div>

              <div className="space-y-6">
                <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl group-hover:bg-blue-50/50 transition-standard">
                  <div>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-0.5">Deployment</p>
                    <p className="text-xs font-bold text-slate-700">{prof.division?.name || 'Central Intel'}</p>
                  </div>
                  <Icons.Divisions className="w-4 h-4 text-slate-300 group-hover:text-blue-400 transition-standard" />
                </div>

                <div className="flex items-center justify-between px-2">
                  <div className="flex flex-col">
                    <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Commencement</span>
                    <span className="text-[11px] font-bold text-slate-500">
                      {prof.createdAt ? format(new Date(prof.createdAt), 'MMM dd, yyyy') : '-'}
                    </span>
                  </div>
                  
                  {user?.role === 'division_head' && (
                    <button
                      onClick={() => {
                        if (window.confirm('Terminate this professional node?')) {
                          handleRemove(prof._id);
                        }
                      }}
                      className="p-3 bg-rose-50 text-rose-400 hover:text-white hover:bg-rose-600 rounded-xl transition-standard shadow-sm active:scale-90"
                      title="Decommission Node"
                    >
                      <Icons.Delete className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Modern Modal Overhaul */}
      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 flex items-center justify-center z-[100] p-6 lg:p-12">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={handleCloseModal}
              className="absolute inset-0 bg-slate-950/80 backdrop-blur-md"
            ></motion.div>
            
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-xl bg-white rounded-[2.5rem] shadow-2xl overflow-hidden"
            >
              <div className="p-10">
                <div className="flex items-center justify-between mb-10">
                  <h3 className="text-3xl font-black text-slate-900 tracking-tight">Identity Provisioning</h3>
                  <button onClick={handleCloseModal} className="p-3 rounded-full hover:bg-slate-50 transition-standard">
                    <Icons.Close className="w-6 h-6 text-slate-400" />
                  </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-8">
                  <div className="space-y-2">
                    <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Full Name</label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full bg-slate-50 border-0 p-5 rounded-2xl text-[15px] font-bold text-slate-900 focus:ring-2 focus:ring-blue-500/10 transition-standard"
                      placeholder="Node identifier..."
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Secure Email</label>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full bg-slate-50 border-0 p-5 rounded-2xl text-[15px] font-bold text-slate-900 focus:ring-2 focus:ring-blue-500/10 transition-standard"
                      placeholder="Communication bridge..."
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Security Key (Password)</label>
                    <input
                      type="password"
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      className="w-full bg-slate-50 border-0 p-5 rounded-2xl text-[15px] font-bold text-slate-900 focus:ring-2 focus:ring-blue-500/10 transition-standard"
                      placeholder="••••••••"
                      required
                      minLength="6"
                    />
                  </div>

                  {user?.role === 'director' && (
                    <div className="space-y-2">
                      <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Strategic Division</label>
                      <select
                        value={formData.divisionId}
                        onChange={(e) => setFormData({ ...formData, divisionId: e.target.value })}
                        className="w-full bg-slate-50 border-0 p-5 rounded-2xl text-[15px] font-bold text-slate-900 focus:ring-2 focus:ring-blue-500/10 transition-standard"
                        required
                      >
                        <option value="">Select Division Node</option>
                        {divisions.map(d => (
                          <option key={d._id} value={d._id}>{d.name}</option>
                        ))}
                      </select>
                    </div>
                  )}

                  <div className="pt-6 flex gap-4">
                    <button
                      type="button"
                      onClick={handleCloseModal}
                      className="flex-1 py-5 rounded-2xl bg-slate-100 text-slate-500 font-black text-sm uppercase tracking-widest hover:bg-slate-200 transition-standard"
                    >
                      Abort
                    </button>
                    <button type="submit" className="flex-[2] py-5 rounded-2xl bg-slate-900 text-white font-black text-sm uppercase tracking-widest hover:bg-black transition-standard shadow-xl shadow-slate-900/10">
                      provision node
                    </button>
                  </div>
                </form>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Professionals;
