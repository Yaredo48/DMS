import { useAuth } from '../context/AuthContext';

const Dashboard = () => {
  const { user } = useAuth();

  return (
    <div>
      <h2 className="text-2xl mb-4">Dashboard</h2>
      <p>Welcome to your dashboard, {user?.name}. You are logged in as {user?.role}.</p>
    </div>
  );
};

export default Dashboard;
