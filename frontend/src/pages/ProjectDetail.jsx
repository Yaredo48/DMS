import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { format } from 'date-fns';
import { getProject } from '../services/projectService';
import { getTasks, createTask, updateTaskStatus, deleteTask } from '../services/taskService';
import { getProfessionals } from '../services/professionalService';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Loading from '../components/Loading';
import icons from '../utils/icons';

const Icons = icons;

const ProjectDetail = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const { success, error: showError } = useToast();
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [professionals, setProfessionals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [taskForm, setTaskForm] = useState({ 
    title: '', 
    description: '', 
    assignedTo: '', 
    priority: 'Medium', 
    dueDate: '' 
  });

  useEffect(() => {
    fetchData();
  }, [id]);

  const fetchData = async () => {
    try {
      const [projRes, tasksRes, profRes] = await Promise.all([
        getProject(id),
        getTasks(),
        getProfessionals(),
      ]);
      setProject(projRes.data);
      // Filter tasks belonging to this project
      setTasks(tasksRes.data.filter(t => t.project?._id === id));
      // Filter professionals by division
      setProfessionals(profRes.data.filter(p => p.division?._id === projRes.data.division?._id));
    } catch (err) {
      showError('Failed to load project intelligence');
    } finally {
      setLoading(false);
    }
  };

  const handleTaskStatusChange = async (taskId, newStatus) => {
    try {
      await updateTaskStatus(taskId, newStatus);
      success(`Node transitioned to ${newStatus}`);
      fetchData();
    } catch (err) {
      showError('Failed to update node state');
    }
  };

  const handleDeleteTask = async (taskId) => {
    try {
      await deleteTask(taskId);
      success('Execution node terminated');
      fetchData();
    } catch (err) {
      showError('Failed to delete node');
    }
  };

  const handleTaskSubmit = async (e) => {
    e.preventDefault();
    try {
      await createTask({ ...taskForm, projectId: id });
      success('New execution node established');
      setShowTaskForm(false);
      setTaskForm({ title: '', description: '', assignedTo: '', priority: 'Medium', dueDate: '' });
      fetchData();
    } catch (err) {
      showError(err.response?.data?.message || 'Failed to establish node');
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'Critical': return 'badge-danger';
      case 'High': return 'badge-warning';
      case 'Medium': return 'badge-info';
      case 'Low': return 'badge-success';
      default: return 'bg-slate-100 text-slate-600';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Done': return 'status-done';
      case 'In Progress': return 'status-in-progress';
      case 'To Do': return 'status-to-do';
      case 'On Hold': return 'status-on-hold';
      default: return 'status-not-started';
    }
  };

  if (loading) return <Loading text="Syncing project data..." />;
  if (!project) return <div className="text-center py-20 text-slate-400 font-bold">Node not found.</div>;

  const completedCount = tasks.filter(t => t.status === 'Done').length;
  const completionPercentage = tasks.length > 0 
    ? Math.round((completedCount / tasks.length) * 100) 
    : 0;

  return (
    <div className="space-y-10">
      {/* Premium Header */}
      <div className="card bg-slate-900 text-white p-12 overflow-hidden border-0 shadow-2xl shadow-slate-900/10 relative">
        <div className="absolute inset-0 gradient-mesh opacity-20"></div>
        
        <div className="relative z-10">
          <div className="flex flex-col md:flex-row justify-between items-start gap-8">
            <div className="max-w-3xl">
              <div className="flex items-center gap-3 mb-6">
                <span className={`badge border-0 font-black text-[10px] tracking-widest px-4 py-1.5 uppercase ${getStatusColor(project.status)}`}>
                  {project.status}
                </span>
                <span className="text-slate-400 font-bold text-xs uppercase tracking-widest">• Project Ledger</span>
              </div>
              <h1 className="text-5xl font-black mb-6 tracking-tight leading-tight">{project.name}</h1>
              <p className="text-slate-400 text-lg font-medium leading-relaxed mb-8">{project.description}</p>
              
              <div className="flex flex-wrap gap-8">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
                    <Icons.Calendar className="w-5 h-5 text-blue-400" />
                  </div>
                  <div>
                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-0.5">Deadline</p>
                    <p className="text-sm font-bold text-slate-200">
                      {project.endDate ? format(new Date(project.endDate), 'MMMM dd, yyyy') : 'No date set'}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
                    <Icons.Divisions className="w-5 h-5 text-blue-400" />
                  </div>
                  <div>
                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-0.5">Ownership</p>
                    <p className="text-sm font-bold text-slate-200">{project.division?.name || 'N/A'}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="w-full md:w-80 space-y-8">
              <div className="p-6 rounded-3xl bg-white/5 backdrop-blur-sm border border-white/10">
                <div className="flex justify-between items-end mb-4">
                  <span className="text-sm font-bold text-slate-400 uppercase tracking-widest">Progress</span>
                  <span className="text-2xl font-black text-blue-400">{completionPercentage}%</span>
                </div>
                <div className="h-2 rounded-full bg-white/10 w-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${completionPercentage}%` }}
                    className="h-full bg-blue-500"
                  />
                </div>
              </div>
              
              {(user?.role === 'division_head' || user?.role === 'director') && (
                <button 
                  onClick={() => setShowTaskForm(true)}
                  className="w-full py-4 bg-white text-slate-900 rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-blue-50 transition-standard shadow-xl active:scale-95 flex items-center justify-center gap-2"
                >
                  <Icons.Plus className="w-5 h-5" />
                  Establish Node
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Task Streams */}
      <div className="grid grid-cols-1 gap-8">
        <div className="flex items-center justify-between mb-4 px-2">
          <h2 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-3">
            <span className="w-2 h-8 bg-blue-600 rounded-full"></span>
            Operational Ledger
          </h2>
          <div className="flex gap-4">
            <Link to="/projects" className="text-xs font-bold text-slate-400 hover:text-slate-900 transition-standard">← Master List</Link>
          </div>
        </div>

        <div className="space-y-4">
          {tasks.length > 0 ? (
            tasks.map((task, idx) => (
              <motion.div 
                key={task._id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                className="card p-6 border-0 shadow-lg shadow-slate-900/5 hover:shadow-xl transition-standard group"
              >
                <div className="flex flex-col lg:flex-row justify-between lg:items-center gap-6">
                  <div className="flex items-center gap-6">
                    <div className="w-14 h-14 rounded-2xl bg-slate-50 flex items-center justify-center group-hover:bg-blue-50 transition-standard">
                      <Icons.Tasks className="w-6 h-6 text-slate-400 group-hover:text-blue-600" />
                    </div>
                    <div>
                      <h4 className="text-lg font-black text-slate-900 mb-1 group-hover:text-blue-700 transition-standard">{task.title}</h4>
                      <p className="text-sm text-slate-400 font-medium max-w-xl line-clamp-1">{task.description}</p>
                    </div>
                  </div>

                  <div className="flex items-center flex-wrap gap-6">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center font-bold text-[10px] text-slate-500">
                        {task.assignedTo?.name?.charAt(0)}
                      </div>
                      <span className="text-xs font-bold text-slate-600">{task.assignedTo?.name || 'Unassigned'}</span>
                    </div>

                    <div className="h-8 w-px bg-slate-100 hidden lg:block"></div>

                    <div className="flex items-center gap-2">
                      <Icons.Calendar className="w-4 h-4 text-slate-400" />
                      <span className="text-xs font-bold text-slate-500">
                        {task.dueDate ? format(new Date(task.dueDate), 'MMM dd') : 'No date'}
                      </span>
                    </div>

                    <span className={`badge ${getPriorityColor(task.priority)} font-black px-4`}>
                      {task.priority}
                    </span>

                    <select
                      value={task.status}
                      onChange={(e) => handleTaskStatusChange(task._id, e.target.value)}
                      disabled={user?.role === 'director' || (user?.role === 'professional' && task.assignedTo?._id !== user._id)}
                      className={`badge border-0 font-black px-4 py-2 cursor-pointer focus:ring-2 focus:ring-blue-500/10 ${getStatusColor(task.status)}`}
                    >
                      <option value="To Do">To Do</option>
                      <option value="In Progress">In Progress</option>
                      <option value="On Hold">On Hold</option>
                      <option value="Done">Done</option>
                    </select>

                    {user?.role === 'division_head' && (
                      <button
                        onClick={() => {
                          if (window.confirm('Terminate this execution node?')) {
                            handleDeleteTask(task._id);
                          }
                        }}
                        className="p-3 rounded-xl bg-rose-50 text-rose-400 hover:text-rose-600 hover:bg-rose-100 transition-standard"
                      >
                        <Icons.Delete className="w-5 h-5" />
                      </button>
                    )}
                  </div>
                </div>
              </motion.div>
            ))
          ) : (
            <div className="py-20 text-center card bg-slate-50 border-dashed border-2 border-slate-200 shadow-none">
              <Icons.Tasks className="w-16 h-16 text-slate-200 mx-auto mb-4" />
              <p className="text-slate-400 font-bold">No operational nodes in this stream.</p>
            </div>
          )}
        </div>
      </div>

      {/* Modern Modal Overhaul */}
      <AnimatePresence>
        {showTaskForm && (
          <div className="fixed inset-0 flex items-center justify-center z-[100] p-6 lg:p-12">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowTaskForm(false)}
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
                  <h3 className="text-3xl font-black text-slate-900 tracking-tight">Node Configuration</h3>
                  <button onClick={() => setShowTaskForm(false)} className="p-3 rounded-full hover:bg-slate-50 transition-standard">
                    <Icons.Close className="w-6 h-6 text-slate-400" />
                  </button>
                </div>

                <form onSubmit={handleTaskSubmit} className="space-y-8">
                  <div className="space-y-2">
                    <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Title</label>
                    <input
                      type="text"
                      value={taskForm.title}
                      onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })}
                      className="w-full bg-slate-50 border-0 p-5 rounded-2xl text-[15px] font-bold text-slate-900 focus:ring-2 focus:ring-blue-500/10 transition-standard"
                      placeholder="Execution identifier..."
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Instruction Ledger</label>
                    <textarea
                      value={taskForm.description}
                      onChange={(e) => setTaskForm({ ...taskForm, description: e.target.value })}
                      className="w-full bg-slate-50 border-0 p-5 rounded-2xl text-[15px] font-bold text-slate-900 focus:ring-2 focus:ring-blue-500/10 transition-standard h-32"
                      placeholder="Node objectives..."
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-2">
                      <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Professional Assignment</label>
                      <select
                        value={taskForm.assignedTo}
                        onChange={(e) => setTaskForm({ ...taskForm, assignedTo: e.target.value })}
                        className="w-full bg-slate-50 border-0 p-5 rounded-2xl text-[15px] font-bold text-slate-900 focus:ring-2 focus:ring-blue-500/10 transition-standard"
                        required
                      >
                        <option value="">Select Talent Node</option>
                        {professionals.map(p => (
                          <option key={p._id} value={p._id}>{p.name}</option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Priority Index</label>
                      <select
                        value={taskForm.priority}
                        onChange={(e) => setTaskForm({ ...taskForm, priority: e.target.value })}
                        className="w-full bg-slate-50 border-0 p-5 rounded-2xl text-[15px] font-bold text-slate-900 focus:ring-2 focus:ring-blue-500/10 transition-standard"
                      >
                        <option value="Low">Low</option>
                        <option value="Medium">Medium</option>
                        <option value="High">High</option>
                        <option value="Critical">Critical</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Execution Deadline</label>
                    <input
                      type="date"
                      value={taskForm.dueDate}
                      onChange={(e) => setTaskForm({ ...taskForm, dueDate: e.target.value })}
                      className="w-full bg-slate-50 border-0 p-5 rounded-2xl text-[15px] font-bold text-slate-900 focus:ring-2 focus:ring-blue-500/10 transition-standard"
                    />
                  </div>

                  <div className="pt-6 flex gap-4">
                    <button
                      type="button"
                      onClick={() => setShowTaskForm(false)}
                      className="flex-1 py-5 rounded-2xl bg-slate-100 text-slate-500 font-black text-sm uppercase tracking-widest hover:bg-slate-200 transition-standard"
                    >
                      Abort
                    </button>
                    <button type="submit" className="flex-[2] py-5 rounded-2xl bg-slate-900 text-white font-black text-sm uppercase tracking-widest hover:bg-black transition-standard shadow-xl shadow-slate-900/10">
                      Sync Node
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

export default ProjectDetail;
