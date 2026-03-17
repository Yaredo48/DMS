import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { format } from 'date-fns';
import { getTasks, updateTaskStatus, deleteTask } from '../services/taskService';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Loading from '../components/Loading';
import EmptyState from '../components/EmptyState';
import icons from '../utils/icons';

const Icons = icons;

const Tasks = () => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const { user } = useAuth();
  const { success, error: showError } = useToast();

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      const { data } = await getTasks();
      setTasks(data);
    } catch (err) {
      showError('Failed to load operational data');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (taskId, newStatus) => {
    try {
      await updateTaskStatus(taskId, newStatus);
      success(`Node status changed to ${newStatus}`);
      fetchTasks();
    } catch (err) {
      showError('Failed to update node status');
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteTask(id);
      success('Execution node terminated');
      fetchTasks();
    } catch (err) {
      showError('Failed to terminate node');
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

  const filteredTasks = tasks.filter(task => {
    if (filter === 'all') return true;
    return task.status === filter;
  });

  if (loading) return <Loading text="Syncing operational ledger..." />;

  return (
    <div className="space-y-10">
      {/* Premium Header and Filters */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 px-2">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="w-2 h-8 bg-blue-600 rounded-full"></span>
            <h1 className="text-4xl font-black text-slate-900 tracking-tight">Operation Ledger</h1>
          </div>
          <p className="text-slate-400 font-bold text-sm ml-4 border-l-2 border-slate-100 pl-4 uppercase tracking-widest">
            Cross-Project Execution Synchronizer
          </p>
        </div>

        {/* Modern Filter Segment */}
        <div className="flex p-1.5 bg-slate-100 rounded-2xl">
          {['all', 'To Do', 'In Progress', 'Done'].map(status => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-standard ${
                filter === status
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              {status === 'all' ? 'All Nodes' : status}
            </button>
          ))}
        </div>
      </div>

      <AnimatePresence mode="popLayout">
        {filteredTasks.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
          >
            <EmptyState
              icon="✅"
              title={filter === 'all' ? 'No operational nodes' : `No nodes in ${filter}`}
              description={filter === 'all' ? 'The ledger is clear. Tasks will appear here when initialized.' : `Current trajectory contains no nodes with '${filter}' status.`}
            />
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredTasks.map((task, idx) => (
              <motion.div 
                key={task._id}
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                className="card border-0 shadow-xl shadow-slate-900/5 hover:shadow-2xl hover:shadow-blue-900/10 transition-standard group flex flex-col p-8 bg-white border-2 border-transparent hover:border-blue-50"
              >
                <div className="flex justify-between items-start mb-6">
                  <div className="w-12 h-12 rounded-2xl bg-slate-50 flex items-center justify-center group-hover:bg-blue-50 transition-standard">
                    <Icons.Tasks className="w-5 h-5 text-slate-400 group-hover:text-blue-600" />
                  </div>
                  <span className={`badge border-0 font-black text-[10px] tracking-widest px-4 py-1.5 uppercase ${getStatusColor(task.status)}`}>
                    {task.status}
                  </span>
                </div>

                <div className="flex-grow space-y-3">
                  <h3 className="text-xl font-black text-slate-900 group-hover:text-blue-700 transition-standard line-clamp-1 tracking-tight">
                    {task.title}
                  </h3>
                  <p className="text-slate-400 text-sm font-medium line-clamp-2 leading-relaxed">
                    {task.description}
                  </p>
                </div>

                <div className="my-8 space-y-4 pt-6 border-t border-slate-50">
                  {task.project && (
                    <Link
                      to={`/projects/${task.project._id}`}
                      className="flex items-center gap-2 text-xs font-black text-blue-600 uppercase tracking-widest hover:text-blue-800 transition-standard"
                    >
                      <Icons.Briefcase className="w-3 h-3" />
                      {task.project.name}
                    </Link>
                  )}

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center text-[8px] font-black text-slate-500">
                        {task.assignedTo?.name?.charAt(0) || '?'}
                      </div>
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                        {task.assignedTo?.name || 'Unassigned'}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                      <Icons.Calendar className="w-3 h-3" />
                      {task.dueDate ? format(new Date(task.dueDate), 'MMM dd') : 'No Date'}
                    </div>
                  </div>
                </div>

                <div className="mt-auto pt-4 flex items-center justify-between">
                  <div className="flex items-center gap-3 flex-grow">
                    <span className={`badge ${getPriorityColor(task.priority)} font-black text-[9px]`}>
                      {task.priority}
                    </span>
                    
                    {user?.role === 'professional' && task.assignedTo?._id === user._id && (
                      <select
                        value={task.status}
                        onChange={(e) => handleStatusChange(task._id, e.target.value)}
                        className={`text-[10px] font-black uppercase tracking-widest border-0 bg-slate-50 rounded-xl px-3 py-2 focus:ring-2 focus:ring-blue-500/10 cursor-pointer ${getStatusColor(task.status)}`}
                      >
                        <option value="To Do">Queue</option>
                        <option value="In Progress">Active</option>
                        <option value="Done">Finalize</option>
                      </select>
                    )}
                  </div>

                  {(user?.role === 'division_head' || user?.role === 'director') && (
                    <button
                      onClick={() => {
                        if (window.confirm('Terminate this operational node?')) {
                          handleDelete(task._id);
                        }
                      }}
                      className="p-3 bg-slate-50 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-standard"
                      title="Decommission Node"
                    >
                      <Icons.Delete className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Tasks;
