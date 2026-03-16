import { Link, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Layout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navLinks = [
    { name: 'Dashboard', path: '/dashboard', roles: ['director', 'division_head', 'professional'] },
    { name: 'Divisions', path: '/divisions', roles: ['director'] },
    { name: 'Professionals', path: '/professionals', roles: ['director', 'division_head'] },
    { name: 'Projects', path: '/projects', roles: ['director', 'division_head', 'professional'] },
    { name: 'Tasks', path: '/tasks', roles: ['director', 'division_head', 'professional'] },
    { name: 'Announcements', path: '/announcements', roles: ['director', 'division_head', 'professional'] },
    { name: 'Profile', path: '/profile', roles: ['director', 'division_head', 'professional'] },
  ];

  const filteredLinks = navLinks.filter(link => link.roles.includes(user?.role));

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Sidebar */}
      <div className="w-64 bg-white shadow-md">
        <div className="p-4 border-b">
          <h2 className="text-xl font-semibold">DMS</h2>
          <p className="text-sm text-gray-600">Role: {user?.role}</p>
        </div>
        <nav className="p-2">
          {filteredLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              className="block p-2 mb-1 rounded hover:bg-gray-200"
            >
              {link.name}
            </Link>
          ))}
          <button
            onClick={handleLogout}
            className="w-full text-left p-2 mt-4 rounded bg-red-500 text-white hover:bg-red-600"
          >
            Logout
          </button>
        </nav>
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="bg-white shadow-sm p-4">
          <h1 className="text-2xl">Welcome, {user?.name}</h1>
        </header>
        <main className="flex-1 overflow-y-auto p-4">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default Layout;
