import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getProject } from '../services/projectService';
import { getTasks, createTask, updateTaskStatus, deleteTask } from '../services/taskService';
import { useAuth } from '../context/AuthContext';

const ProjectDetail = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [taskForm, setTaskForm] = useState({ title: '', description: '', assignedTo: '', priority: 'Medium', dueDate: '' });
  const [professionals, setProfessionals] = useState([]); // for assignee dropdown

  useEffect(() => {
    fetchData();
  }, [id]);

  const fetchData = async () => {
    try {
      const [projRes, tasksRes] = await Promise.all([
        getProject(id),
        getTasks(),
      ]);
      setProject(projRes.data);
      // Filter tasks belonging to this project
      setTasks(tasksRes.data.filter(t => t.project?._id === id));
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  // Fetch professionals in this division for assignee dropdown (if division head)
  useEffect(() => {
    if (user?.role === 'division_head' && project) {
      // You might want to fetch professionals from your backend filtered by division
      // For simplicity, we'll use the professionals endpoint and filter client-side
      import('../services/professionalService').then(({ getProfessionals }) => {
        getProfessionals().then(res => {
          setProfessionals(res.data.filter(p => p.division?._id === project.division?._id));
        });
      });
    }
  }, [project]);

  const handleTaskStatusChange = async (taskId, newStatus) => {
    try {
      await updateTaskStatus(taskId, newStatus);
      fetchData();
    } catch (error) {
      alert('Failed to update status');
    }
  };

  const handleDeleteTask = async (taskId) => {
    if (window.confirm('Delete task?')) {
      try {
        await deleteTask(taskId);
        fetchData();
      } catch (error) {
        alert('Delete failed');
      }
    }
  };

  const handleTaskSubmit = async (e) => {
    e.preventDefault();
    try {
      await createTask({ ...taskForm, projectId: id });
      setShowTaskForm(false);
      setTaskForm({ title: '', description: '', assignedTo: '', priority: 'Medium', dueDate: '' });
      fetchData();
    } catch (error) {
      alert('Create task failed');
    }
  };

  if (loading) return <div>Loading...</div>;
  if (!project) return <div>Project not found</div>;

  return (
    <div>
      <h2 className="text-2xl mb-2">{project.name}</h2>
      <p className="mb-4">{project.description}</p>
      <p><strong>Status:</strong> {project.status}</p>
      <p><strong>Start:</strong> {project.startDate ? new Date(project.startDate).toLocaleDateString() : 'N/A'}</p>
      <p><strong>Deadline:</strong> {project.deadline ? new Date(project.deadline).toLocaleDateString() : 'N/A'}</p>

      <hr className="my-6" />

      <div className="flex justify-between items-center mb-4">
        <h3 className="text-xl">Tasks</h3>
        {user?.role === 'division_head' && (
          <button
            onClick={() => setShowTaskForm(true)}
            className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
          >
            Add Task
          </button>
        )}
      </div>

      {tasks.length === 0 ? (
        <p>No tasks yet.</p>
      ) : (
        <div className="space-y-4">
          {tasks.map(task => (
            <div key={task._id} className="bg-white p-4 rounded shadow">
              <div className="flex justify-between items-start">
                <div>
                  <h4 className="font-semibold">{task.title}</h4>
                  <p className="text-sm text-gray-600">{task.description}</p>
                  <p className="text-xs mt-1">
                    Assigned to: {task.assignedTo?.name} | Priority: {task.priority} | Due: {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'N/A'}
                  </p>
                </div>
                <div className="flex items-center space-x-2">
                  {user?.role === 'professional' && task.assignedTo?._id === user._id && (
                    <select
                      value={task.status}
                      onChange={(e) => handleTaskStatusChange(task._id, e.target.value)}
                      className="border p-1 rounded text-sm"
                    >
                      <option value="To Do">To Do</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Done">Done</option>
                    </select>
                  )}
                  {user?.role === 'division_head' && (
                    <button
                      onClick={() => handleDeleteTask(task._id)}
                      className="text-red-600 hover:text-red-800 text-sm"
                    >
                      Delete
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal for adding task */}
      {showTaskForm && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center">
          <div className="bg-white p-6 rounded-lg w-96">
            <h3 className="text-xl mb-4">Add Task</h3>
            <form onSubmit={handleTaskSubmit}>
              <div className="mb-4">
                <label className="block mb-1">Title</label>
                <input
                  type="text"
                  value={taskForm.title}
                  onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })}
                  className="w-full border p-2 rounded"
                  required
                />
              </div>
              <div className="mb-4">
                <label className="block mb-1">Description</label>
                <textarea
                  value={taskForm.description}
                  onChange={(e) => setTaskForm({ ...taskForm, description: e.target.value })}
                  className="w-full border p-2 rounded"
                  rows="2"
                />
              </div>
              <div className="mb-4">
                <label className="block mb-1">Assign To</label>
                <select
                  value={taskForm.assignedTo}
                  onChange={(e) => setTaskForm({ ...taskForm, assignedTo: e.target.value })}
                  className="w-full border p-2 rounded"
                  required
                >
                  <option value="">Select professional</option>
                  {professionals.map(p => (
                    <option key={p._id} value={p._id}>{p.name}</option>
                  ))}
                </select>
              </div>
              <div className="mb-4">
                <label className="block mb-1">Priority</label>
                <select
                  value={taskForm.priority}
                  onChange={(e) => setTaskForm({ ...taskForm, priority: e.target.value })}
                  className="w-full border p-2 rounded"
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                  <option value="Critical">Critical</option>
                </select>
              </div>
              <div className="mb-4">
                <label className="block mb-1">Due Date</label>
                <input
                  type="date"
                  value={taskForm.dueDate}
                  onChange={(e) => setTaskForm({ ...taskForm, dueDate: e.target.value })}
                  className="w-full border p-2 rounded"
                />
              </div>
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setShowTaskForm(false)}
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

export default ProjectDetail;
