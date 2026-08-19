import React, { useState } from 'react';
import { updateProject, deleteProject, getJoinRequests, acceptRequest, rejectRequest } from '../services/apiService';
import TasksTab from './TasksTab';

export default function ProjectCard({ project, onUpdate }) {
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ name: project.name, description: project.description, skills: project.skills, status: project.status });
  const [requests, setRequests] = useState([]);
  const [showRequests, setShowRequests] = useState(false);
  const [showTasks, setShowTasks] = useState(false);

  const handleEdit = () => setEditing(true);
  const handleCancel = () => setEditing(false);
  const handleSave = async () => {
    await updateProject(project.id, form);
    setEditing(false);
    onUpdate();
  };
  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this project?')) {
      await deleteProject(project.id);
      onUpdate();
    }
  };

  const loadRequests = async () => {
    const reqs = await getJoinRequests(project.id);
    setRequests(reqs);
    setShowRequests(true);
    setShowTasks(false);
  };

  const toggleTasks = () => {
    setShowTasks(!showTasks);
    setShowRequests(false);
  }

  const handleAccept = async (req) => {
    await acceptRequest(project.id, req);
    loadRequests();
    onUpdate();
  };

  const handleReject = async (req) => {
    await rejectRequest(project.id, req);
    loadRequests();
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      {editing ? (
        <div className="space-y-4">
          <input type="text" name="name" value={form.name} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-md" />
          <textarea name="description" value={form.description} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-md" />
          <input type="text" name="skills" value={form.skills} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-md" />
          <select name="status" value={form.status} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-md">
            <option value="Active">Active</option>
            <option value="Completed">Completed</option>
            <option value="Archived">Archived</option>
          </select>
          <div className="flex justify-end space-x-2">
            <button onClick={handleCancel} className="px-4 py-2 bg-gray-200 rounded-md">Cancel</button>
            <button onClick={handleSave} className="px-4 py-2 bg-blue-600 text-white rounded-md">Save</button>
          </div>
        </div>
      ) : (
        <div>
          <h3 className="text-lg font-bold text-gray-800">{project.name}</h3>
          <p className="text-gray-600 mt-2">{project.description}</p>
          <div className="mt-4">
            {project.skills.split(',').map(skill => <span key={skill} className="inline-block bg-gray-200 rounded-full px-3 py-1 text-sm font-semibold text-gray-700 mr-2 mb-2">{skill}</span>)}
          </div>
          <div className="flex justify-end space-x-2 mt-4">
            <button onClick={handleEdit} className="px-4 py-2 bg-gray-200 rounded-md">Edit</button>
            <button onClick={handleDelete} className="px-4 py-2 bg-red-500 text-white rounded-md">Delete</button>
            <button onClick={loadRequests} className="px-4 py-2 bg-blue-600 text-white rounded-md">Requests ({requests.length})</button>
            <button onClick={toggleTasks} className="px-4 py-2 bg-green-500 text-white rounded-md">Tasks</button>
          </div>
        </div>
      )}
      {showRequests && (
        <div className="mt-4">
          <h4 className="font-semibold">Join Requests</h4>
          {requests.length > 0 ? (
            <ul className="space-y-2 mt-2">
              {requests.map(req => (
                <li key={req.id} className="flex justify-between items-center bg-gray-100 p-2 rounded-md">
                  <span>{req.name}</span>
                  <div className="space-x-2">
                    <button onClick={() => handleAccept(req)} className="px-2 py-1 bg-green-500 text-white rounded-md">Accept</button>
                    <button onClick={() => handleReject(req)} className="px-2 py-1 bg-red-500 text-white rounded-md">Reject</button>
                  </div>
                </li>
              ))}
            </ul>
          ) : <p className="text-gray-500 mt-2">No pending requests.</p>}
        </div>
      )}
      {showTasks && <TasksTab project={project} />}
    </div>
  );
}
