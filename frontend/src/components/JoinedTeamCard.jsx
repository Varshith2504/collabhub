import React, { useState } from 'react';
import { updateMemberStatus } from '../services/apiService';

const BASE_URL = "https://collab-backend-production-a2b8.up.railway.app";

async function fetchTeamMembers(projectId) {
  try {
    const r = await fetch(`${BASE_URL}/projects/${projectId}/members`);
    return r.ok ? await r.json() : [];
  } catch {
    return [];
  }
}

export default function JoinedTeamCard({ project, user }) {
  const [expanded, setExpanded] = useState(false);
  const [members, setMembers] = useState([]);
  const [memberStatus, setMemberStatus] = useState("");

  const loadMembers = async () => {
    const m = await fetchTeamMembers(project.id);
    setMembers(m);
  };

  const toggle = () => {
    if (!expanded) loadMembers();
    setExpanded(e => !e);
  };

  const updateStatus = async () => {
    if (!memberStatus.trim()) return;
    try {
      await updateMemberStatus(user.id, project.id, memberStatus.trim());
      alert(`Progress updated: ${memberStatus}`);
      setMemberStatus("");
    } catch (e) {
      console.error(e);
      alert("Failed to update status.");
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h3 className="text-lg font-bold text-gray-800">{project.name}</h3>
      <p className="text-gray-600 mt-2">{project.description}</p>
      <div className="mt-4">
        {project.skills.split(',').map(skill => <span key={skill} className="inline-block bg-gray-200 rounded-full px-3 py-1 text-sm font-semibold text-gray-700 mr-2 mb-2">{skill}</span>)}
      </div>
      <div className="mt-4 flex items-center">
        <input
          className="w-full px-3 py-2 border border-gray-300 rounded-md"
          placeholder="Update your progress..."
          value={memberStatus}
          onChange={e => setMemberStatus(e.target.value)}
        />
        <button onClick={updateStatus} className="ml-2 px-4 py-2 bg-blue-600 text-white rounded-md">Update</button>
      </div>
      <div className="flex justify-end mt-4">
        <button onClick={toggle} className="px-4 py-2 bg-gray-200 rounded-md">{expanded ? 'Hide' : 'Details'}</button>
      </div>
      {expanded && (
        <div className="mt-4">
          <h4 className="font-semibold">Team Members</h4>
          {members.length > 0 ? (
            <ul className="space-y-2 mt-2">
              {members.map(m => (
                <li key={m.id} className="flex justify-between items-center bg-gray-100 p-2 rounded-md">
                  <span>{m.name}</span>
                  <span className="text-sm text-gray-500">{m.email}</span>
                </li>
              ))}
            </ul>
          ) : <p className="text-gray-500 mt-2">No members loaded.</p>}
        </div>
      )}
    </div>
  );
}
