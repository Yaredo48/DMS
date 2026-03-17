import { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { getProject, createProject, updateProject } from '../services/projectService';
import { useToast } from '../context/ToastContext';
import Loading from '../components/Loading';
import icons from '../utils/icons';

const Icons = icons;

const ProjectForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { success, error } = useToast();
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    startDate: '',
    deadline: '',
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (id) {
      fetchProject();
    }
  }, [id]);

  const fetchProject = async () => {
    try {
      setLoading(true);
      const { data } = await getProject(id);
      setFormData({
        name: data.name,
        description: data.description || '',
        startDate: data.startDate ? data.startDate.slice(0, 10) : '',
        deadline: data.deadline ? data.deadline.slice(0, 10) : '',
      });
    } catch (err) {
      error('Failed to sync node metadata');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      if (id) {
        await updateProject(id, formData);
        success('Strategic node synchronized successfully');
      } else {
        await createProject(formData);
        success('New strategic initialization successful');
      }
      navigate('/projects');
    } catch (err) {
      error('Initialization sync failed');
    } finally {
      setLoading(false);
    }
  };

  if (loading && id) return <Loading text="Syncing node metadata..." />;

  return (
    <div className="max-w-5xl mx-auto space-y-10">
      {/* Premium Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 px-2">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="w-2 h-8 bg-blue-600 rounded-full"></span>
            <h1 className="text-4xl font-black text-slate-900 tracking-tight">
              {id ? 'Node Configuration' : 'Project Initialization'}
            </h1>
          </div>
          <p className="text-slate-400 font-bold text-sm ml-4 border-l-2 border-slate-100 pl-4 uppercase tracking-widest">
            {id ? 'Synchronizing Strategic Metadata' : 'Establishing New Operational Node'}
          </p>
        </div>
        
        <Link 
          to="/projects" 
          className="text-xs font-black text-slate-400 hover:text-slate-900 transition-standard flex items-center gap-2 uppercase tracking-widest"
        >
          <Icons.ArrowRight className="w-4 h-4 rotate-180" />
          Abort Sequence
        </Link>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="grid grid-cols-1 lg:grid-cols-3 gap-8"
      >
        {/* Help Sidebar */}
        <div className="lg:col-span-1 space-y-8">
          <div className="card bg-slate-900 p-8 text-white rounded-[2.5rem] shadow-2xl relative overflow-hidden">
             <div className="absolute inset-0 gradient-mesh opacity-10"></div>
             <div className="relative z-10 space-y-6">
                <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center">
                   <Icons.Shield className="w-6 h-6 text-blue-400" />
                </div>
                <h3 className="text-xl font-black tracking-tight">Initialization Protocol</h3>
                <p className="text-slate-400 text-sm font-medium leading-relaxed">
                   Proper node configuration ensures strategic alignment across all divisions. Ensure all metadata is accurate before master ledger synchronization.
                </p>
                <div className="pt-4 space-y-4">
                   <div className="flex items-start gap-3">
                      <div className="w-5 h-5 bg-blue-500 rounded-lg flex-shrink-0 mt-1 flex items-center justify-center">
                         <span className="text-[10px] font-black">1</span>
                      </div>
                      <p className="text-[11px] font-bold text-slate-200 uppercase tracking-wider">Define operational scope</p>
                   </div>
                   <div className="flex items-start gap-3">
                      <div className="w-5 h-5 bg-blue-500 rounded-lg flex-shrink-0 mt-1 flex items-center justify-center">
                         <span className="text-[10px] font-black">2</span>
                      </div>
                      <p className="text-[11px] font-bold text-slate-200 uppercase tracking-wider">Establish temporal boundaries</p>
                   </div>
                   <div className="flex items-start gap-3">
                      <div className="w-5 h-5 bg-blue-500 rounded-lg flex-shrink-0 mt-1 flex items-center justify-center">
                         <span className="text-[10px] font-black">3</span>
                      </div>
                      <p className="text-[11px] font-bold text-slate-200 uppercase tracking-wider">Commit to Master Ledger</p>
                   </div>
                </div>
             </div>
          </div>
        </div>

        {/* Main Form Area */}
        <div className="lg:col-span-2">
          <form onSubmit={handleSubmit} className="card bg-white p-10 border-0 shadow-2xl shadow-slate-900/10 space-y-8 rounded-[2.5rem]">
            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Strategic Designation (Project Name)</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className="w-full bg-slate-50 border-0 p-5 rounded-2xl text-lg font-bold text-slate-900 focus:ring-2 focus:ring-blue-500/10 transition-standard"
                  placeholder="E.g., Quantum Synthesis Initiative"
                  required
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Node Description & Objectives</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  className="w-full bg-slate-50 border-0 p-5 rounded-2xl text-sm font-medium text-slate-700 h-40 focus:ring-2 focus:ring-blue-500/10 transition-standard leading-relaxed"
                  placeholder="Outline strategic goals and operational parameters..."
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Commencement Date</label>
                  <input
                    type="date"
                    name="startDate"
                    value={formData.startDate}
                    onChange={handleChange}
                    className="w-full bg-slate-50 border-0 p-5 rounded-2xl text-[13px] font-bold text-slate-900 focus:ring-2 focus:ring-blue-500/10 transition-standard"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Termination Deadline</label>
                  <input
                    type="date"
                    name="deadline"
                    value={formData.deadline}
                    onChange={handleChange}
                    className="w-full bg-slate-50 border-0 p-5 rounded-2xl text-[13px] font-bold text-slate-900 focus:ring-2 focus:ring-blue-500/10 transition-standard"
                  />
                </div>
              </div>
            </div>

            <div className="pt-10 flex gap-4">
               <button
                  type="button"
                  onClick={() => navigate('/projects')}
                  className="flex-1 py-5 rounded-2xl bg-slate-100 text-slate-500 font-black text-xs uppercase tracking-widest hover:bg-slate-200 transition-standard"
               >
                  Abort
               </button>
               <button 
                  type="submit" 
                  disabled={loading}
                  className="flex-[2] py-5 rounded-2xl bg-slate-900 text-white font-black text-xs uppercase tracking-widest hover:bg-black transition-standard shadow-xl shadow-slate-900/10 disabled:opacity-50"
               >
                  {loading ? 'Processing Sync...' : (id ? 'Synchronize Node' : 'Initialize Command')}
               </button>
            </div>
          </form>
        </div>
      </motion.div>
    </div>
  );
};

export default ProjectForm;
