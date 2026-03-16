import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getProjects, deleteProject } from '../services/projectService';
import { useAuth } from '../context/AuthContext';

const Projects = () => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      const { data } = await getProjects();
      setProjects(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete project?')) {
      try {
        await deleteProject(id);
        fetchProjects();
      } catch (error) {
        alert('Delete failed');
      }
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl">Projects</h2>
        {(user?.role === 'division_head' || user?.role === 'director') && (
          <Link
            to="/projects/new"
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
          >
            New Project
          </Link>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {projects.map((project) => (
          <div key={project._id} className="bg-white p-4 rounded shadow">
            <h3 className="text-xl font-semibold">{project.name}</h3>
            <p className="text-gray-600 mt-2">{project.description}</p>
            <p className="text-sm mt-2">Status: {project.status}</p>
            <p className="text-sm">Deadline: {project.deadline ? new Date(project.deadline).toLocaleDateString() : 'N/A'}</p>
            <div className="mt-4 flex justify-between">
              <Link
                to={`/projects/${project._id}`}
                className="text-blue-600 hover:underline"
              >
                View Details
              </Link>
              {(user?.role === 'division_head' || user?.role === 'director') && (
                <div>
                  <Link
                    to={`/projects/edit/${project._id}`}
                    className="text-yellow-600 hover:underline mr-2"
                  >
                    Edit
                  </Link>
                  <button
                    onClick={() => handleDelete(project._id)}
                    className="text-red-600 hover:underline"
                  >
                    Delete
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Projects;
