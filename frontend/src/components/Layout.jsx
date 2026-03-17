import { Link, Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Icons from './icons/IconLibrary';
import { motion } from 'framer-motion';

const Layout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { name: 'Operations Hub', path: '/dashboard', icon: <Icons.Dashboard className="w-5 h-5" />, roles: ['director', 'division_head', 'professional'] },
    { name: 'Strategic Units', path: '/divisions', icon: <Icons.Divisions className="w-5 h-5" />, roles: ['director'] },
    { name: 'Talent Network', path: '/professionals', icon: <Icons.Professionals className="w-5 h-5" />, roles: ['director', 'division_head'] },
    { name: 'Master Ledger', path: '/projects', icon: <Icons.Projects className="w-5 h-5" />, roles: ['director', 'division_head', 'professional'] },
    { name: 'Tactical Nodes', path: '/tasks', icon: <Icons.Tasks className="w-5 h-5" />, roles: ['director', 'division_head', 'professional'] },
    { name: 'Intelligence Feed', path: '/announcements', icon: <Icons.Announcements className="w-5 h-5" />, roles: ['director', 'division_head', 'professional'] },
    { name: 'Node Identity', path: '/profile', icon: <Icons.Profile className="w-5 h-5" />, roles: ['director', 'division_head', 'professional'] },
  ];

  const filteredItems = navItems.filter(item => item.roles.includes(user?.role));
  const isActive = (path) => location.pathname === path;

  return (
    <motion.div className="flex h-screen bg-slate-50/50" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>
      {/* Sidebar */}
      <aside className="w-80 sidebar-premium flex flex-col fixed h-full z-20 shadow-[4px_0_24px_rgba(0,0,0,0.02)]">
        {/* Brand/Logo */}
        <div className="p-8 pb-4">
          <Link to="/dashboard" className="flex items-center gap-4 group">
            <div className="w-12 h-12 rounded-2xl gradient-premium flex items-center justify-center shadow-lg shadow-blue-900/20 group-hover:rotate-6 transition-standard">
              <Icons.Dashboard className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-black tracking-tight text-slate-900 leading-tight">DMS</h1>
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">Hub Systems</span>
            </div>
          </Link>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-4 py-8 overflow-y-auto space-y-8">
          <div>
            <h3 className="px-4 text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] mb-4">Main Menu</h3>
            <ul className="space-y-1.5">
              {filteredItems.map((item) => (
                <li key={item.path}>
                  <Link
                    to={item.path}
                    className={`flex items-center gap-4 px-4 py-3.5 rounded-2xl transition-standard group relative ${
                      isActive(item.path)
                        ? 'bg-blue-50 text-blue-700 shadow-sm'
                        : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                  >
                    <span className={`p-2 rounded-xl transition-standard ${
                      isActive(item.path) ? 'bg-white shadow-sm' : 'group-hover:bg-white'
                    }`}>
                      {item.icon}
                    </span>
                    <span className="font-semibold text-[15px]">{item.name}</span>
                    {isActive(item.path) && (
                      <motion.div 
                        layoutId="nav-indicator"
                        className="absolute right-3 w-1.5 h-1.5 rounded-full bg-blue-600 shadow-[0_0_12px_rgba(37,99,235,0.4)]"
                      />
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </nav>

        {/* User Card & Logout */}
        <div className="p-6 mt-auto">
          <div className="p-4 rounded-3xl bg-slate-900 text-white shadow-2xl shadow-slate-900/20 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/10 rounded-full -translate-y-1/2 translate-x-1/2 group-hover:scale-150 transition-standard"></div>
            <div className="flex items-center gap-3 relative z-10">
              <div className="w-10 h-10 rounded-full border-2 border-slate-700 p-0.5 bg-slate-800">
                <div className="w-full h-full rounded-full bg-blue-500 flex items-center justify-center font-bold text-sm">
                  {user?.name?.charAt(0)}
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-bold text-sm truncate">{user?.name}</p>
                <p className="text-[10px] text-slate-400 font-medium uppercase tracking-wider uppercase">
                  {user?.role?.replace('_', ' ')}
                </p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="mt-4 w-full py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-white text-xs font-bold transition-standard flex items-center justify-center gap-2 border border-white/5 active:scale-95"
            >
              <Icons.Logout className="w-4 h-4 text-slate-400" />
              Sign Out
            </button>
          </div>
        </div>
      </aside>

      {/* Main Container */}
      <div className="flex-1 ml-80 flex flex-col min-h-screen">
        {/* Premium Header */}
        <header className="sticky top-0 z-10 header-glass h-24 px-10 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              {filteredItems.find(item => isActive(item.path))?.name || 'Overview'}
            </h2>
            <p className="text-xs font-semibold text-slate-400">
              {format(new Date(), 'EEEE, MMMM do yyyy')}
            </p>
          </div>

          <div className="flex items-center gap-6">
            <div className="relative group">
              <Icons.Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-blue-600 transition-standard" />
              <input 
                type="text" 
                placeholder="Find anything..." 
                className="w-72 bg-slate-100 border-0 pl-11 pr-5 py-2.5 rounded-2xl text-sm font-medium focus:ring-2 focus:ring-blue-500/20 focus:bg-white transition-standard"
              />
            </div>
            
            <button className="relative p-3 bg-white border border-slate-100 rounded-2xl shadow-sm hover:shadow-md hover:bg-slate-50 transition-standard">
              <Icons.Notifications className="w-5 h-5 text-slate-600" />
              <span className="absolute top-3 right-3 w-2 h-2 bg-rose-500 rounded-full border-2 border-white"></span>
            </button>
          </div>
        </header>

        {/* Page Area */}
        <main className="flex-1 p-10 animate-slide-up">
          <div className="max-w-7xl mx-auto">
            <Outlet />
          </div>
        </main>
      </div>
    </motion.div>
  );
};

export default Layout;
