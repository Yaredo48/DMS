import { useState, useEffect } from 'react';
import { getAnnouncements, createAnnouncement, deleteAnnouncement } from '../services/announcementService';
import { useAuth } from '../context/AuthContext';

const Announcements = () => {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ title: '', content: '', targetDivisionId: '' });
  const { user } = useAuth();

  useEffect(() => {
    fetchAnnouncements();
  }, []);

  const fetchAnnouncements = async () => {
    try {
      const { data } = await getAnnouncements();
      setAnnouncements(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await createAnnouncement(formData);
      setShowForm(false);
      setFormData({ title: '', content: '', targetDivisionId: '' });
      fetchAnnouncements();
    } catch (error) {
      alert('Failed to create announcement');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete announcement?')) {
      try {
        await deleteAnnouncement(id);
        fetchAnnouncements();
      } catch (error) {
        alert('Delete failed');
      }
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl">Announcements</h2>
        {(user?.role === 'director' || user?.role === 'division_head') && (
          <button
            onClick={() => setShowForm(true)}
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
          >
            New Announcement
          </button>
        )}
      </div>

      <div className="space-y-4">
        {announcements.map((ann) => (
          <div key={ann._id} className="bg-white p-4 rounded shadow">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="text-lg font-semibold">{ann.title}</h3>
                <p className="text-gray-700 mt-1">{ann.content}</p>
                <p className="text-xs text-gray-500 mt-2">
                  Posted by {ann.postedBy?.name} on {new Date(ann.createdAt).toLocaleString()}
                  {ann.targetDivision && ` to ${ann.targetDivision.name}`}
                </p>
              </div>
              {(user?.role === 'director' || ann.postedBy?._id === user?._id) && (
                <button
                  onClick={() => handleDelete(ann._id)}
                  className="text-red-600 hover:text-red-800"
                >
                  Delete
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Modal for new announcement */}
      {showForm && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center">
          <div className="bg-white p-6 rounded-lg w-96">
            <h3 className="text-xl mb-4">New Announcement</h3>
            <form onSubmit={handleSubmit}>
              <div className="mb-4">
                <label className="block mb-1">Title</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full border p-2 rounded"
                  required
                />
              </div>
              <div className="mb-4">
                <label className="block mb-1">Content</label>
                <textarea
                  value={formData.content}
                  onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                  className="w-full border p-2 rounded"
                  rows="3"
                  required
                />
              </div>
              {user?.role === 'director' && (
                <div className="mb-4">
                  <label className="block mb-1">Target Division (leave empty for global)</label>
                  <input
                    type="text"
                    value={formData.targetDivisionId}
                    onChange={(e) => setFormData({ ...formData, targetDivisionId: e.target.value })}
                    placeholder="Division ID"
                    className="w-full border p-2 rounded"
                  />
                </div>
              )}
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="bg-gray-300 px-4 py-2 rounded mr-2"
                >
                  Cancel
                </button>
                <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded">
                  Post
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Announcements;
