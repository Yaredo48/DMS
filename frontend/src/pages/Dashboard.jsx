import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Loading from '../components/Loading';
import { getMyTasks, getMyProjects, getAllAnnouncements } from '../services/dashboardService';
import api from '../services/api';
import { motion } from 'framer-motion';
import { ProjectStatusPieChart, TaskPriorityBarChart, DivisionPerformanceChart, TaskTimelineChart } from '../components/charts/ProjectProgressChart';
import Icons from '../components/icons/IconLibrary';
import { format } from 'date-fns';

const Dashboard = () => {
  const { user } = useAuth();
  const { error: showError } = useToast();
  const [stats, setStats] = useState(null);
  const [recentTasks, setRecentTasks] = useState([]);
  const [upcomingTasks, setUpcomingTasks] = useState([]);
  const [recentAnnouncements, setRecentAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [tasksRes, projectsRes, announcementsRes] = await Promise.all([
        getMyTasks(),
        getMyProjects(),
        getAllAnnouncements(),
      ]);

      const tasks = tasksRes.data;
      const projects = projectsRes.data;
      const announcements = announcementsRes.data;

      let statsData = {};
      
      if (user?.role === 'director') {
        try {
          const summaryRes = await api.get('/reports/summary');
          const allStats = summaryRes.data;
          statsData = {
            totalDivisions: allStats.length,
            totalProjects: allStats.reduce((acc, d) => acc + d.projects, 0),
            totalTasks: allStats.reduce((acc, d) => acc + d.tasks, 0),
            totalProfessionals: allStats.reduce((acc, d) => acc + d.professionals, 0),
            completedProjects: allStats.reduce((acc, d) => acc + (d.projects - d.activeProjects), 0),
            summary: allStats,
          };
        } catch (err) {
          console.error('Failed to fetch summary:', err);
        }
      } else if (user?.role === 'division_head') {
        statsData = {
          totalProjects: projects.length,
          totalTasks: tasks.length,
          completedProjects: projects.filter(p => p.status === 'Completed').length,
          inProgressProjects: projects.filter(p => p.status === 'In Progress').length,
          activeTasks: tasks.filter(t => t.status !== 'Done').length,
          completedTasks: tasks.filter(t => t.status === 'Done').length,
        };
      } else {
        statsData = {
          assignedTasks: tasks.length,
          completedTasks: tasks.filter(t => t.status === 'Done').length,
          inProgressTasks: tasks.filter(t => t.status === 'In Progress').length,
          todoTasks: tasks.filter(t => t.status === 'To Do').length,
        };
      }

      setStats(statsData);
      
      const sortedTasks = [...tasks].sort((a, b) => 
        new Date(b.createdAt) - new Date(a.createdAt)
      ).slice(0, 5);
      setRecentTasks(sortedTasks);

      const now = new Date();
      const upcoming = tasks
        .filter(t => t.dueDate && t.status !== 'Done')
        .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
        .slice(0, 5);
      setUpcomingTasks(upcoming);

      const sortedAnnouncements = [...announcements]
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 3);
      setRecentAnnouncements(sortedAnnouncements);

    } catch (err) {
      showError('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'Critical': return 'badge-danger';
      case 'High': return 'badge-warning';
      case 'Medium': return 'badge-info';
      case 'Low': return 'badge-success';
      default: return 'bg-gray-100 text-gray-600';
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

  if (loading) return <Loading text="Initializing Dashboard..." />;

  return (
    <div className="space-y-10">
      {/* Welcome Hero - Refined */}
      <motion.div 
        className="relative overflow-hidden rounded-[2.5rem] bg-slate-900 p-12 text-white shadow-2xl shadow-slate-900/10"
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
      >
        <div className="absolute inset-0 gradient-mesh opacity-20"></div>
        <div className="absolute inset-0 bg-gradient-to-r from-blue-600/20 to-transparent"></div>
        
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-8">
          <div className="max-w-xl">
            <h2 className="text-4xl font-black mb-4 tracking-tight">
              Good day, <span className="text-blue-400">{user?.name?.split(' ')[0]}</span>.
            </h2>
            <p className="text-slate-400 text-lg font-medium leading-relaxed">
              {user?.role === 'director' && "Unified organizational intelligence at your fingertips."}
              {user?.role === 'division_head' && "Operational excellence starts with your division's data."}
              {user?.role === 'professional' && "Focus on your tasks and lead through performance."}
            </p>
          </div>
          
          <div className="flex gap-4">
            <Link 
              to="/projects" 
              className="px-8 py-4 bg-white/10 hover:bg-white/15 rounded-2xl backdrop-blur-xl border border-white/10 transition-standard font-bold text-sm tracking-wide"
            >
              Master View
            </Link>
            <Link 
              to="/tasks" 
              className="px-8 py-4 bg-blue-600 hover:bg-blue-500 text-white rounded-2xl font-bold text-sm tracking-wide shadow-xl shadow-blue-600/30 transition-standard active:scale-95"
            >
              Active Tasks
            </Link>
          </div>
        </div>
      </motion.div>

      {/* Stats - Grid refined */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {user?.role === 'director' && (
          <>
            <StatCard 
              title="Global Divisions" 
              value={stats?.totalDivisions || 0} 
              icon={<Icons.Divisions className="w-6 h-6" />}
              color="bg-white"
              textColor="text-slate-900"
              iconBg="bg-blue-50 text-blue-600"
            />
            <StatCard 
              title="Portfolio Projects" 
              value={stats?.totalProjects || 0} 
              icon={<Icons.Projects className="w-6 h-6" />}
              color="bg-white"
              textColor="text-slate-900"
              iconBg="bg-teal-50 text-teal-600"
            />
            <StatCard 
              title="Execution Units (Tasks)" 
              value={stats?.totalTasks || 0} 
              icon={<Icons.Tasks className="w-6 h-6" />}
              color="bg-white"
              textColor="text-slate-900"
              iconBg="bg-rose-50 text-rose-600"
            />
            <StatCard 
              title="Expert Talent" 
              value={stats?.totalProfessionals || 0} 
              icon={<Icons.Professionals className="w-6 h-6" />}
              color="bg-slate-900"
              textColor="text-white"
              iconBg="bg-white/10 text-blue-400"
            />
          </>
        )}

        {user?.role === 'division_head' && (
          <>
            <StatCard 
              title="Active Workstreams" 
              value={stats?.totalProjects || 0} 
              icon={<Icons.Projects className="w-6 h-6" />}
              color="bg-white"
            />
            <StatCard 
              title="Currently In Progress" 
              value={stats?.inProgressProjects || 0} 
              icon={<Icons.Progress className="w-6 h-6" />}
              color="bg-white"
            />
            <StatCard 
              title="Delivered Successfully" 
              value={stats?.completedProjects || 0} 
              icon={<Icons.Check className="w-6 h-6" />}
              color="bg-white"
            />
            <StatCard 
              title="Division Tasks" 
              value={stats?.totalTasks || 0} 
              icon={<Icons.Tasks className="w-6 h-6" />}
              color="bg-slate-900"
              textColor="text-white"
            />
          </>
        )}
      </div>

      {/* Multi-Column Intelligence Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Visual Intelligence */}
        <div className="lg:col-span-2 space-y-8">
          <div className="card border-0 shadow-2xl shadow-slate-900/5 min-h-[400px]">
            <div className="flex items-center justify-between mb-8">
              <h3 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-3">
                <span className="w-1.5 h-6 bg-blue-600 rounded-full"></span>
                Operational Analytics
              </h3>
              <div className="flex gap-2">
                <button className="p-2 rounded-xl bg-slate-50 text-slate-400 font-bold text-[10px] uppercase tracking-widest px-4 border border-slate-100">Weekly</button>
                <button className="p-2 rounded-xl bg-white text-slate-900 font-bold text-[10px] uppercase tracking-widest px-4 border border-slate-200">Monthly</button>
              </div>
            </div>
            <div className="h-[300px] w-full bg-slate-50/50 rounded-[2rem] border border-dashed border-slate-200 flex items-center justify-center">
              {/* Chart Placeholder styling */}
              <div className="text-center">
                <Icons.ChartBar className="w-12 h-12 text-slate-200 mx-auto mb-4" />
                <p className="text-slate-400 font-semibold text-sm">Advanced Visualization Engine</p>
              </div>
            </div>
          </div>

          {/* Activity Table - Premium Overhaul */}
          <div className="card p-0 border-0 shadow-2xl shadow-slate-900/5">
            <div className="p-8 border-b border-slate-50 flex items-center justify-between">
              <h3 className="text-xl font-bold text-slate-900 tracking-tight">Critical Streams</h3>
              <Link to="/tasks" className="text-blue-600 font-bold text-xs hover:text-blue-700 transition-standard">View Full Ledger →</Link>
            </div>
            <div className="table-container border-0 rounded-none">
              <table className="table">
                <thead>
                  <tr>
                    <th>Work Item</th>
                    <th>Intelligence Node</th>
                    <th>Urgency</th>
                    <th>Current State</th>
                  </tr>
                </thead>
                <tbody>
                  {recentTasks.map((task) => (
                    <tr key={task._id} className="group cursor-pointer">
                      <td>
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center group-hover:bg-blue-50 transition-standard">
                            <Icons.Tasks className="w-5 h-5 text-slate-400 group-hover:text-blue-600" />
                          </div>
                          <span className="font-bold text-slate-900 text-sm">{task.title}</span>
                        </div>
                      </td>
                      <td className="text-slate-500 font-semibold text-[13px]">{task.project?.name || 'Unlinked'}</td>
                      <td>
                        <span className={`badge ${getPriorityColor(task.priority)}`}>
                          {task.priority}
                        </span>
                      </td>
                      <td>
                        <span className={`badge ${getStatusColor(task.status)} font-black`}>
                          {task.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Actionable Insights Column */}
        <div className="space-y-8">
          {/* Announcements - Premium Card */}
          <div className="card bg-blue-600 text-white border-0 shadow-[0_32px_64px_-16px_rgba(37,99,235,0.3)] min-h-[300px]">
            <div className="flex items-center justify-between mb-8">
              <h3 className="text-xl font-bold tracking-tight">Intelligence Feed</h3>
              <Icons.Notifications className="w-6 h-6 text-blue-200" />
            </div>
            <div className="space-y-6">
              {recentAnnouncements.map((ann) => (
                <div key={ann._id} className="p-5 rounded-[1.5rem] bg-white/10 backdrop-blur-sm border border-white/10 hover:bg-white/15 transition-standard cursor-pointer">
                  <h4 className="font-bold text-[15px] mb-2">{ann.title}</h4>
                  <p className="text-blue-100 text-xs leading-relaxed line-clamp-2 mb-4 opacity-80">{ann.content}</p>
                  <div className="flex items-center gap-3">
                    <div className="w-6 h-6 rounded-full bg-blue-400 flex items-center justify-center font-bold text-[10px]">
                      {ann.postedBy?.name?.charAt(0)}
                    </div>
                    <span className="text-[10px] uppercase font-black tracking-widest text-blue-200">{format(new Date(ann.createdAt), 'MMM dd')}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Upcoming Card */}
          <div className="card border-0 shadow-2xl shadow-slate-900/5">
            <h3 className="text-xl font-bold text-slate-900 tracking-tight mb-8">Pulse Checklist</h3>
            <div className="space-y-6">
              {upcomingTasks.map((task) => (
                <div key={task._id} className="flex items-start gap-4">
                  <div className="mt-1 w-5 h-5 rounded-md border-2 border-slate-200 flex-shrink-0"></div>
                  <div>
                    <p className="font-bold text-slate-900 text-sm mb-1 leading-tight">{task.title}</p>
                    <div className="flex items-center gap-2 text-[11px] font-bold text-slate-400">
                      <Icons.Calendar className="w-3.5 h-3.5" />
                      {format(new Date(task.dueDate), 'MMMM dd')}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ title, value, icon, color, textColor = "text-slate-900", iconBg = "bg-slate-50 text-slate-400" }) => (
  <div className={`${color} card p-8 border-0 shadow-2xl shadow-slate-900/5 group`}>
    <div className="flex items-start justify-between mb-6">
      <div className={`w-14 h-14 rounded-[1.25rem] ${iconBg} flex items-center justify-center transition-standard group-hover:scale-110 group-hover:rotate-6`}>
        {icon}
      </div>
      <div className="p-1.5 rounded-lg bg-green-50 text-green-600 font-black text-[10px] tracking-widest uppercase">+2.5%</div>
    </div>
    <p className={`text-4xl font-black ${textColor} mb-2 tracking-tight`}>{value}</p>
    <p className={`${textColor === "text-white" ? "text-slate-400" : "text-slate-500"} text-xs font-bold uppercase tracking-[0.1em]`}>{title}</p>
  </div>
);

export default Dashboard;
