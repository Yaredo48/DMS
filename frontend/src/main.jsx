import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
  <Route path="/projects/new" element={<ProjectForm />} />
  <Route path="/projects/edit/:id" element={<ProjectForm />} />
  <Route path="/projects/:id" element={<ProjectDetail />} /> // we'll create next
  </StrictMode>,
)
