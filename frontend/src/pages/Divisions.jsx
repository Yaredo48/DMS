import { useState, useEffect } from 'react';
import { getDivisions, createDivision, updateDivision, deleteDivision } from '../services/divisionService';
import { useAuth } from '../context/AuthContext';

const Divisions = () => {
  const [divisions, setDivisions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingDivision, setEditingDivision] = useState(null);
  const [formData, setFormData] = useState({ name: '', headId: '' });
  const { user } = useAuth(); // To get token, but we already have interceptor

  useEffect(() => {
    fetchDivisions();
  }, []);

  const fetchDivisions = async () => {
    try {
      setLoading(true);
      const { data } = await getDivisions();
      setDivisions(data);
    } catch (err) {
      setError('Failed to load divisions');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (division = null) => {
    if (division) {
      setEditingDivision(division);
      setFormData({ name: division.name, headId: division.head?._id || '' });
    } else {
      setEditingDivision(null);
      setFormData({ name: '', headId: '' });
    }
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingDivision(null);
    setFormData({ name: '', headId: '' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingDivision) {
        await updateDivision(editingDivision._id, formData);
      } else {
        await createDivision(formData);
      }
      handleCloseModal();
      fetchDivisions();
    } catch (err) {
      alert(err.response?.data?.message || 'Operation failed');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure?')) {
      try {
        await deleteDivision(id);
        fetchDivisions();
      } catch (err) {
        alert('Delete failed');
      }
    }
  };

  if (loading) return <div>Loading...</div>;
  if (error) return <div className="text-red-500">{error}</div>;

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl">Divisions</h2>
        <button
          onClick={() => handleOpenModal()}
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
        >
          Add Division
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full bg-white border">
          <thead>
            <tr>
              <th className="border p-2">Name</th>
              <th className="border p-2">Head</th>
              <th className="border p-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {divisions.map((div) => (
              <tr key={div._id}>
                <td className="border p-2">{div.name}</td>
                <td className="border p-2">{div.head?.name || 'Unassigned'}</td>
                <td className="border p-2">
                  <button
                    onClick={() => handleOpenModal(div)}
                    className="bg-yellow-500 text-white px-2 py-1 rounded mr-2 hover:bg-yellow-600"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(div._id)}
                    className="bg-red-500 text-white px-2 py-1 rounded hover:bg-red-600"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal for create/edit */}
      {showModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center">
          <div className="bg-white p-6 rounded-lg w-96">
            <h3 className="text-xl mb-4">{editingDivision ? 'Edit Division' : 'New Division'}</h3>
            <form onSubmit={handleSubmit}>
              <div className="mb-4">
                <label className="block mb-1">Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full border p-2 rounded"
                  required
                />
              </div>
              <div className="mb-4">
                <label className="block mb-1">Head ID (User ID)</label>
                <input
                  type="text"
                  value={formData.headId}
                  onChange={(e) => setFormData({ ...formData, headId: e.target.value })}
                  className="w-full border p-2 rounded"
                  required
                />
                <p className="text-sm text-gray-500 mt-1">Enter the ID of a user with role 'division_head'</p>
              </div>
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="bg-gray-300 px-4 py-2 rounded mr-2"
                >
                  Cancel
                </button>
                <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded">
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Divisions;
