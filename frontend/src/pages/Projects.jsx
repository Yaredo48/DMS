import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { format } from 'date-fns';
import { getProjects, deleteProject } from '../services/projectService';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Loading from '../components/Loading';
import EmptyState from '../components/EmptyState';
import icons from '../utils/icons';

const Icons = icons;

const Projects = () => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const { success, error: showError } = useToast();

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      const { data } = await getProjects();
      setProjects(data);
    } catch (err) {
      showError('Failed to load projects');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteProject(id);
      success('Project deleted successfully');
      fetchProjects();
    } catch (err) {
      showError('Failed to delete project');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Done': 
      case 'Completed': return 'status-done';
      case 'In Progress': return 'status-in-progress';
      case 'On Hold': return 'status-on-hold';
      default: return 'status-not-started';
    }
  };

  if (loading) return <Loading text="Syncing project ledger..." />;

  return (
    <div className="space-y-10">
      {/* Premium Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 mb-4 px-2">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="w-2 h-8 bg-blue-600 rounded-full"></span>
            <h1 className="text-4xl font-black text-slate-900 tracking-tight">Master Ledger</h1>
          </div>
          <p className="text-slate-400 font-bold text-sm ml-4 border-l-2 border-slate-100 pl-4 uppercase tracking-widest">
            Strategic Project Distribution Node
          </p>
        </div>
        
        {(user?.role === 'division_head' || user?.role === 'director') && (
          <Link
            to="/projects/new"
            className="group flex items-center gap-3 px-8 py-4 bg-slate-900 text-white rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-blue-600 transition-standard shadow-2xl shadow-slate-900/10 active:scale-95"
          >
            <Icons.Plus className="w-5 h-5 group-hover:rotate-90 transition-standard" />
            Establish New Node
          </Link>
        )}
      </div>

      {projects.length === 0 ? (
        <EmptyState
          icon="📋"
          title="No operational nodes"
          description="The master ledger is currently empty. Initialize a new project node to begin."
          action={
            (user?.role === 'division_head' || user?.role === 'director')
              ? { label: 'Initialize Node', onClick: () => window.location.href = '/projects/new' }
              : null
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {projects.map((project, idx) => {
            const completedCount = project.completedTasksCount || 0;
            const totalCount = project.tasksCount || 0;
            const progress = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

            return (
              <motion.div 
                key={project._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                className="card border-0 shadow-xl shadow-slate-900/5 hover:shadow-2xl hover:shadow-blue-900/10 transition-standard group flex flex-col p-8 bg-white border-2 border-transparent hover:border-blue-50"
              >
                <div className="flex justify-between items-start mb-6">
                  <div className={`w-14 h-14 rounded-2xl flex items-center justify-center bg-slate-50 group-hover:bg-blue-50 transition-standard`}>
                    <Icons.Briefcase className="w-6 h-6 text-slate-400 group-hover:text-blue-600" />
                  </div>
                  <span className={`badge border-0 font-black text-[10px] tracking-widest px-4 py-1.5 uppercase ${getStatusColor(project.status)}`}>
                    {project.status}
                  </span>
                </div>

                <div className="flex-grow space-y-3">
                  <h3 className="text-xl font-black text-slate-900 group-hover:text-blue-700 transition-standard line-clamp-1 tracking-tight">
                    {project.name}
                  </h3>
                  <p className="text-slate-400 text-sm font-medium line-clamp-2 leading-relaxed">
                    {project.description}
                  </p>
                </div>

                <div className="my-8 space-y-6 pt-6 border-t border-slate-50">
                  <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-widest text-slate-400">
                    <span className="flex items-center gap-2">
                       <Icons.Divisions className="w-3" />
                       {project.division?.name || 'Central'}
                    </span>
                    <span className="flex items-center gap-2">
                       <Icons.Calendar className="w-3" />
                       {project.deadline ? format(new Date(project.deadline), 'MMM dd, yyyy') : 'No Date'}
                    </span>
                  </div>

                  <div className="space-y-3">
                    <div className="flex justify-between items-end">
                      <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Progress</span>
                      <span className="text-sm font-black text-blue-600">{progress}%</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-slate-100 w-full overflow-hidden">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${progress}%` }}
                        className="h-full bg-blue-500 rounded-full"
                      />
                    </div>
                    <div className="flex justify-between text-[10px] font-bold text-slate-400">
                       <span>{completedCount} Completed</span>
                       <span>{totalCount} Nodes Total</span>
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between">
                  <Link
                    to={`/projects/${project._id}`}
                    className="flex items-center gap-2 px-6 py-3 bg-slate-50 text-slate-600 rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-blue-600 hover:text-white transition-standard"
                  >
                    Enter Insight
                    <Icons.ArrowRight className="w-3 h-3" />
                  </Link>

                  {(user?.role === 'division_head' || user?.role === 'director') && (
                    <div className="flex gap-2">
                      <Link
                        to={`/projects/edit/${project._id}`}
                        className="p-3 bg-slate-50 text-slate-400 hover:text-amber-600 hover:bg-amber-50 rounded-xl transition-standard"
                        title="Modify Node"
                      >
                        <Icons.Edit className="w-4 h-4" />
                      </Link>
                      <button
                        onClick={() => {
                          if (window.confirm('Terminate this operational node?')) {
                            handleDelete(project._id);
                          }
                        }}
                        className="p-3 bg-slate-50 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-standard"
                        title="Decommission Node"
                      >
                        <Icons.Delete className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Projects;
