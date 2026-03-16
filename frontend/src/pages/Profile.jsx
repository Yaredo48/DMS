import { useAuth } from '../context/AuthContext';

const Profile = () => {
  const { user } = useAuth();

  return (
    <div className="max-w-md mx-auto bg-white p-6 rounded shadow">
      <h2 className="text-2xl mb-4">My Profile</h2>
      <div className="space-y-3">
        <p><strong>Name:</strong> {user?.name}</p>
        <p><strong>Email:</strong> {user?.email}</p>
        <p><strong>Role:</strong> {user?.role}</p>
        <p><strong>Division:</strong> {user?.division?.name || 'N/A'}</p>
      </div>
      {/* You can add a form to update profile (name, password) later */}
    </div>
  );
};

export default Profile;
