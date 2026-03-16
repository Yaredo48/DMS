import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

// Pages (we'll create them later)
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Divisions from './pages/Divisions';
import Professionals from './pages/Professionals';
import Projects from './pages/Projects';
import Tasks from './pages/Tasks';
import Announcements from './pages/Announcements';
import Profile from './pages/Profile';

import Layout from './components/Layout';

// ... inside Routes
<Route element={<Layout />}>
  <Route path="/dashboard" element={<Dashboard />} />
  <Route path="/divisions" element={<Divisions />} />
  <Route path="/professionals" element={<Professionals />} />
  <Route path="/projects" element={<Projects />} />
  <Route path="/tasks" element={<Tasks />} />
  <Route path="/announcements" element={<Announcements />} />
  <Route path="/profile" element={<Profile />} />
</Route>

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/divisions"
            element={
              <ProtectedRoute allowedRoles={['director']}>
                <Divisions />
              </ProtectedRoute>
            }
          />
          <Route
            path="/professionals"
            element={
              <ProtectedRoute allowedRoles={['director', 'division_head']}>
                <Professionals />
              </ProtectedRoute>
            }
          />
          <Route
            path="/projects"
            element={
              <ProtectedRoute>
                <Projects />
              </ProtectedRoute>
            }
          />
          <Route
            path="/tasks"
            element={
              <ProtectedRoute>
                <Tasks />
              </ProtectedRoute>
            }
          />
          <Route
            path="/announcements"
            element={
              <ProtectedRoute>
                <Announcements />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            }
          />
          <Route path="/" element={<Navigate to="/dashboard" />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;