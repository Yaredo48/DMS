import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { format } from 'date-fns';
import { getAnnouncements, createAnnouncement, deleteAnnouncement } from '../services/announcementService';
import { getDivisions } from '../services/divisionService';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Loading from '../components/Loading';
import EmptyState from '../components/EmptyState';
import icons from '../utils/icons';

const Icons = icons;

const Announcements = () => {
  const [announcements, setAnnouncements] = useState([]);
  const [divisions, setDivisions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ title: '', content: '', targetDivisionId: '' });
  const { user } = useAuth();
  const { success, error: showError } = useToast();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [annRes, divRes] = await Promise.all([
        getAnnouncements(),
        getDivisions(),
      ]);
      setAnnouncements(annRes.data);
      setDivisions(divRes.data);
    } catch (err) {
      showError('Failed to sync intelligence stream');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await createAnnouncement(formData);
      success('Intelligence broadcast successful');
      setShowForm(false);
      setFormData({ title: '', content: '', targetDivisionId: '' });
      fetchData();
    } catch (err) {
      showError('Failed to broadcast intelligence');
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteAnnouncement(id);
      success('Intelligence transmission terminated');
      fetchData();
    } catch (err) {
      showError('Failed to terminate transmission');
    }
  };

  if (loading) return <Loading text="Syncing intelligence feed..." />;

  return (
    <div className="space-y-10">
      {/* Premium Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 px-2">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="w-2 h-8 bg-blue-600 rounded-full"></span>
            <h1 className="text-4xl font-black text-slate-900 tracking-tight">Intelligence Feed</h1>
          </div>
          <p className="text-slate-400 font-bold text-sm ml-4 border-l-2 border-slate-100 pl-4 uppercase tracking-widest">
            Global Strategic Intelligence Stream
          </p>
        </div>
        
        {(user?.role === 'director' || user?.role === 'division_head') && (
          <button
            onClick={() => setShowForm(true)}
            className="group flex items-center gap-3 px-8 py-4 bg-slate-900 text-white rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-blue-600 transition-standard shadow-2xl shadow-slate-900/10 active:scale-95"
          >
            <Icons.Plus className="w-5 h-5 group-hover:rotate-90 transition-standard" />
            Broadcast Intel
          </button>
        )}
      </div>

      {announcements.length === 0 ? (
        <EmptyState
          icon="📢"
          title="Intelligence Stream Offline"
          description="No active broadcasts detected. Important updates will appear in this strategic feed."
          action={
            (user?.role === 'director' || user?.role === 'division_head')
              ? { label: 'Broadcast Intelligence', onClick: () => setShowForm(true) }
              : null
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-8">
          {announcements.map((ann, idx) => (
            <motion.div 
              key={ann._id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.05 }}
              className="card border-0 shadow-xl shadow-slate-900/5 hover:shadow-2xl transition-standard group p-8 bg-white relative overflow-hidden"
            >
              <div className="absolute top-0 left-0 w-1.5 h-full bg-blue-600/10 group-hover:bg-blue-600 transition-standard"></div>
              
              <div className="flex flex-col md:flex-row justify-between gap-6">
                <div className="flex-1 space-y-4">
                  <div className="flex items-center gap-4">
                    <h3 className="text-2xl font-black text-slate-900 group-hover:text-blue-700 transition-standard tracking-tight">
                      {ann.title}
                    </h3>
                    <span className={`badge border-0 font-black text-[10px] tracking-widest px-4 py-1.5 uppercase ${ann.targetDivision ? 'badge-info' : 'badge-success'}`}>
                      {ann.targetDivision ? ann.targetDivision.name : 'Global Broadcast'}
                    </span>
                  </div>
                  
                  <p className="text-slate-600 font-medium leading-relaxed whitespace-pre-wrap text-[15px]">
                    {ann.content}
                  </p>
                  
                  <div className="pt-6 border-t border-slate-50 flex flex-wrap items-center gap-6 text-[11px] font-black uppercase tracking-widest text-slate-400">
                    <div className="flex items-center gap-2">
                       <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 font-black text-[10px]">
                         {ann.postedBy?.name?.charAt(0) || '?'}
                       </div>
                       <span className="text-slate-600">{ann.postedBy?.name || 'Unknown Node'}</span>
                    </div>
                    <span>•</span>
                    <div className="flex items-center gap-2">
                       <Icons.Calendar className="w-4 h-4" />
                       {format(new Date(ann.createdAt), 'MMM dd, yyyy | HH:mm')}
                    </div>
                  </div>
                </div>

                {(user?.role === 'director' || ann.postedBy?._id === user?._id) && (
                  <button
                    onClick={() => {
                      if (window.confirm('Terminate this intelligence transmission?')) {
                        handleDelete(ann._id);
                      }
                    }}
                    className="self-start p-4 bg-rose-50 text-rose-400 hover:text-white hover:bg-rose-600 rounded-2xl transition-standard shadow-sm active:scale-90"
                    title="Terminate Transmission"
                  >
                    <Icons.Delete className="w-5 h-5" />
                  </button>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Modern Modal Overhaul */}
      <AnimatePresence>
        {showForm && (
          <div className="fixed inset-0 flex items-center justify-center z-[100] p-6 lg:p-12">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowForm(false)}
              className="absolute inset-0 bg-slate-950/80 backdrop-blur-md"
            ></motion.div>
            
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-2xl bg-white rounded-[2.5rem] shadow-2xl overflow-hidden"
            >
              <div className="p-10">
                <div className="flex items-center justify-between mb-10">
                  <h3 className="text-3xl font-black text-slate-900 tracking-tight">Intelligence Broadcast</h3>
                  <button onClick={() => setShowForm(false)} className="p-3 rounded-full hover:bg-slate-50 transition-standard">
                    <Icons.Close className="w-6 h-6 text-slate-400" />
                  </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-8">
                  <div className="space-y-2">
                    <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Broadcast Title</label>
                    <input
                      type="text"
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      className="w-full bg-slate-50 border-0 p-5 rounded-2xl text-[15px] font-bold text-slate-900 focus:ring-2 focus:ring-blue-500/10 transition-standard"
                      placeholder="Intelligence identifier..."
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Intelligence Content</label>
                    <textarea
                      value={formData.content}
                      onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                      className="w-full bg-slate-50 border-0 p-5 rounded-2xl text-[15px] font-bold text-slate-900 focus:ring-2 focus:ring-blue-500/10 transition-standard h-40"
                      placeholder="Input strategic updates..."
                      required
                    />
                  </div>

                  {user?.role === 'director' && (
                    <div className="space-y-2">
                      <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Target Distribution</label>
                      <select
                        value={formData.targetDivisionId}
                        onChange={(e) => setFormData({ ...formData, targetDivisionId: e.target.value })}
                        className="w-full bg-slate-50 border-0 p-5 rounded-2xl text-[15px] font-bold text-slate-900 focus:ring-2 focus:ring-blue-500/10 transition-standard"
                      >
                        <option value="">All Divisions (Global)</option>
                        {divisions.map(d => (
                          <option key={d._id} value={d._id}>{d.name}</option>
                        ))}
                      </select>
                    </div>
                  )}

                  <div className="pt-6 flex gap-4">
                    <button
                      type="button"
                      onClick={() => setShowForm(false)}
                      className="flex-1 py-5 rounded-2xl bg-slate-100 text-slate-500 font-black text-sm uppercase tracking-widest hover:bg-slate-200 transition-standard"
                    >
                      Abort
                    </button>
                    <button type="submit" className="flex-[2] py-5 rounded-2xl bg-slate-900 text-white font-black text-sm uppercase tracking-widest hover:bg-black transition-standard shadow-xl shadow-slate-900/10">
                      Sync Broadcast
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

export default Announcements;
