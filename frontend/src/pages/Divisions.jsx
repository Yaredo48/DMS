import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { getDivisions, createDivision, updateDivision, deleteDivision } from '../services/divisionService';
import { getProfessionals } from '../services/professionalService';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Loading from '../components/Loading';
import EmptyState from '../components/EmptyState';
import icons from '../utils/icons';

const Icons = icons;

const Divisions = () => {
  const [divisions, setDivisions] = useState([]);
  const [professionals, setProfessionals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingDivision, setEditingDivision] = useState(null);
  const [formData, setFormData] = useState({ name: '', headId: '' });
  const { user } = useAuth();
  const { success, error: showError } = useToast();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [divRes, profRes] = await Promise.all([
        getDivisions(),
        getProfessionals(),
      ]);
      setDivisions(divRes.data);
      setProfessionals(profRes.data.filter(p => p.role === 'division_head' || p.division === null));
    } catch (err) {
      showError('Failed to sync organisational architecture');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (division = null) => {
    if (division) {
      setEditingDivision(division);
      setFormData({ name: division.name, headId: division.head?._id || '' });
    } else {
      setEditingDivision(null);
      setFormData({ name: '', headId: '' });
    }
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingDivision(null);
    setFormData({ name: '', headId: '' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingDivision) {
        await updateDivision(editingDivision._id, formData);
        success('Organisational node updated');
      } else {
        await createDivision(formData);
        success('Strategic sovereignty established');
      }
      handleCloseModal();
      fetchData();
    } catch (err) {
      showError(err.response?.data?.message || 'Operation failed');
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteDivision(id);
      success('Organisational node decommissioned');
      fetchData();
    } catch (err) {
      showError('Failed to decommission node');
    }
  };

  if (loading) return <Loading text="Mapping organisational architecture..." />;

  return (
    <div className="space-y-10">
      {/* Premium Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 px-2">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="w-2 h-8 bg-blue-600 rounded-full"></span>
            <h1 className="text-4xl font-black text-slate-900 tracking-tight">Organisational Units</h1>
          </div>
          <p className="text-slate-400 font-bold text-sm ml-4 border-l-2 border-slate-100 pl-4 uppercase tracking-widest">
            Strategic Sovereignty Distribution
          </p>
        </div>
        
        {user?.role === 'director' && (
          <button
            onClick={() => handleOpenModal()}
            className="group flex items-center gap-3 px-8 py-4 bg-slate-900 text-white rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-blue-600 transition-standard shadow-2xl shadow-slate-900/10 active:scale-95"
          >
            <Icons.Plus className="w-5 h-5 group-hover:rotate-90 transition-standard" />
            Establish Node
          </button>
        )}
      </div>

      {divisions.length === 0 ? (
        <EmptyState
          icon="🏢"
          title="No organisational nodes"
          description="The organisational map is currently blank. Establish your first strategic division to begin structure."
          action={
            user?.role === 'director'
              ? { label: 'Establish Node', onClick: () => handleOpenModal() }
              : null
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {divisions.map((div, idx) => (
            <motion.div 
              key={div._id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: idx * 0.05 }}
              className="card border-0 shadow-xl shadow-slate-900/5 hover:shadow-2xl hover:shadow-blue-900/10 transition-standard group p-8 bg-white"
            >
              <div className="flex items-center justify-between mb-8">
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center bg-slate-50 group-hover:bg-blue-50 transition-standard`}>
                  <Icons.Divisions className="w-6 h-6 text-slate-400 group-hover:text-blue-600" />
                </div>
                <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-standard">
                  {user?.role === 'director' && (
                    <>
                      <button
                        onClick={() => handleOpenModal(div)}
                        className="p-3 bg-amber-50 text-amber-600 hover:bg-amber-600 hover:text-white rounded-xl transition-standard shadow-sm active:scale-90"
                        title="Configure Node"
                      >
                        <Icons.Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => {
                          if (window.confirm('Decommission this organisational node?')) {
                            handleDelete(div._id);
                          }
                        }}
                        className="p-3 bg-rose-50 text-rose-600 hover:bg-rose-600 hover:text-white rounded-xl transition-standard shadow-sm active:scale-90"
                        title="Terminate Node"
                      >
                        <Icons.Delete className="w-4 h-4" />
                      </button>
                    </>
                  )}
                </div>
              </div>

              <div className="space-y-6">
                <div>
                  <h3 className="text-2xl font-black text-slate-900 group-hover:text-blue-700 transition-standard leading-tight mb-2 uppercase italic">{div.name}</h3>
                  <div className="flex items-center gap-2">
                    <span className="w-1 h-3 bg-blue-500 rounded-full"></span>
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mt-0.5">Strategic Command Center</span>
                  </div>
                </div>

                <div className="pt-6 border-t border-slate-50 space-y-4">
                  <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl group-hover:bg-blue-50/50 transition-standard">
                    <div>
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5">Commanding Authority</p>
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center text-blue-600 text-xs font-black shadow-sm group-hover:bg-blue-600 group-hover:text-white transition-standard">
                          {div.head?.name?.charAt(0) || '?'}
                        </div>
                        <span className="text-xs font-black text-slate-700">{div.head?.name || 'Vacant Command'}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between px-2">
                    <div className="flex flex-col">
                      <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Operational Since</span>
                      <span className="text-[11px] font-bold text-slate-500">
                        {div.createdAt ? new Date(div.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : '-'}
                      </span>
                    </div>
                    <div className="flex -space-x-2">
                      {[1, 2, 3].map(i => (
                        <div key={i} className="w-6 h-6 rounded-full bg-slate-100 border-2 border-white flex items-center justify-center text-[8px] font-black text-slate-400">
                          PI
                        </div>
                      ))}
                    </div>
                  </div>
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
                  <h3 className="text-3xl font-black text-slate-900 tracking-tight">Node Configuration</h3>
                  <button onClick={handleCloseModal} className="p-3 rounded-full hover:bg-slate-50 transition-standard">
                    <Icons.Close className="w-6 h-6 text-slate-400" />
                  </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-8">
                  <div className="space-y-2">
                    <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Strategic Designation (Name)</label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full bg-slate-50 border-0 p-5 rounded-2xl text-[15px] font-bold text-slate-900 focus:ring-2 focus:ring-blue-500/10 transition-standard"
                      placeholder="Division identifier..."
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Commanding Authority</label>
                    <select
                      value={formData.headId}
                      onChange={(e) => setFormData({ ...formData, headId: e.target.value })}
                      className="w-full bg-slate-50 border-0 p-5 rounded-2xl text-[15px] font-bold text-slate-900 focus:ring-2 focus:ring-blue-500/10 transition-standard"
                      required
                    >
                      <option value="">Select Command Lead</option>
                      {professionals.map(p => (
                        <option key={p._id} value={p._id}>{p.name} ({p.email})</option>
                      ))}
                    </select>
                    <p className="text-[10px] font-bold text-slate-400 mt-2 px-2">
                      Assign a validated division head to lead this operational unit.
                    </p>
                  </div>

                  <div className="pt-6 flex gap-4">
                    <button
                      type="button"
                      onClick={handleCloseModal}
                      className="flex-1 py-5 rounded-2xl bg-slate-100 text-slate-500 font-black text-sm uppercase tracking-widest hover:bg-slate-200 transition-standard"
                    >
                      Abort
                    </button>
                    <button type="submit" className="flex-[2] py-5 rounded-2xl bg-slate-900 text-white font-black text-sm uppercase tracking-widest hover:bg-black transition-standard shadow-xl shadow-slate-900/10">
                      {editingDivision ? 'Synchronize Node' : 'Initialize Command'}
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

export default Divisions;
