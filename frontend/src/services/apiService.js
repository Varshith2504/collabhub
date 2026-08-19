const BASE_URL = "https://collab-backend-production-a2b8.up.railway.app";

const getHeaders = () => {
  const user = JSON.parse(sessionStorage.getItem("collab_user"));
  const headers = { "Content-Type": "application/json" };
  if (user && user.token) {
    headers["Authorization"] = `Bearer ${user.token}`;
  }
  return headers;
};

const handleResponse = async (res) => {
  const text = await res.text();
  
  if (!res.ok) {
    if (res.status === 401 || res.status === 403) {
      sessionStorage.removeItem("collab_user");
      window.dispatchEvent(new CustomEvent('authError', { detail: res.status }));
    }
    throw new Error(text || `Error ${res.status}`);
  }
  
  if (!text) return null;
  
  try {
    return JSON.parse(text);
  } catch (e) {
    console.error("Failed to parse JSON:", text);
    return null;
  }
};

// ─── STUDENT ───────────────────────────────────────────────
export const registerStudent = async (student) => {
  const res = await fetch(`${BASE_URL}/students/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(student),
  });
  return handleResponse(res);
};

export const loginStudent = async (email, password) => {
  const res = await fetch(`${BASE_URL}/students/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  return handleResponse(res);
};

// ─── PROJECTS ──────────────────────────────────────────────
export const getAllProjects = async () => {
  const res = await fetch(`${BASE_URL}/projects`, {
    headers: getHeaders()
  });
  return handleResponse(res);
};

export const createProject = async (project) => {
  const res = await fetch(`${BASE_URL}/projects`, {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify(project),
  });
  return handleResponse(res);
};

export const deleteProject = async (id) => {
  const res = await fetch(`${BASE_URL}/projects/${id}`, { 
    method: "DELETE",
    headers: getHeaders()
  });
  return handleResponse(res);
};

export const updateProject = async (id, project) => {
  const res = await fetch(`${BASE_URL}/projects/${id}`, {
    method: "POST", 
    headers: getHeaders(),
    body: JSON.stringify(project),
  });
  return handleResponse(res);
};

// ─── JOIN REQUESTS ─────────────────────────────────────────
export const sendJoinRequest = async (projectId, request) => {
  const res = await fetch(`${BASE_URL}/projects/${projectId}/join`, {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify(request),
  });
  return handleResponse(res);
};

export const getJoinRequests = async (projectId) => {
  const res = await fetch(`${BASE_URL}/projects/${projectId}/requests`, {
    headers: getHeaders()
  });
  return handleResponse(res);
};

export const acceptRequest = async (projectId, request) => {
  const res = await fetch(`${BASE_URL}/projects/${projectId}/accept`, {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify(request),
  });
  return handleResponse(res);
};

export const rejectRequest = async (projectId, request) => {
  const res = await fetch(`${BASE_URL}/projects/${projectId}/reject`, {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify(request),
  });
  return handleResponse(res);
};

// ─── TEAM ──────────────────────────────────────────────────
export const joinTeam = async (studentId, projectId) => {
  const res = await fetch(`${BASE_URL}/team/join`, {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify({ studentId, projectId }),
  });
  return handleResponse(res);
};

export const updateMemberStatus = async (studentId, projectId, statusMessage) => {
  const res = await fetch(`${BASE_URL}/team/status`, {
    method: "PUT",
    headers: getHeaders(),
    body: JSON.stringify({ studentId, projectId, statusMessage }),
  });
  return handleResponse(res);
};

export const leaveProject = async (projectId, studentId) => {
  const res = await fetch(`${BASE_URL}/projects/${projectId}/leave`, {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify({ studentId }),
  });
  return handleResponse(res);
};

// ─── TASKS ──────────────────────────────────────────────────
export const getTasksByProject = async (projectId) => {
  const res = await fetch(`${BASE_URL}/tasks/project/${projectId}`, {
    headers: getHeaders()
  });
  return handleResponse(res);
};

export const createTask = async (task) => {
  const res = await fetch(`${BASE_URL}/tasks`, {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify(task),
  });
  return handleResponse(res);
};

export const updateTask = async (id, task) => {
  const res = await fetch(`${BASE_URL}/tasks/${id}`, {
    method: "PUT",
    headers: getHeaders(),
    body: JSON.stringify(task),
  });
  return handleResponse(res);
};

export const deleteTask = async (id) => {
  const res = await fetch(`${BASE_URL}/tasks/${id}`, {
    method: "DELETE",
    headers: getHeaders()
  });
  return handleResponse(res);
};

// ─── NOTIFICATIONS ──────────────────────────────────────────
export const getNotifications = async (email) => {
  const res = await fetch(`${BASE_URL}/notifications/${email}`, {
    headers: getHeaders()
  });
  return handleResponse(res);
};

export const markNotificationRead = async (id) => {
  const res = await fetch(`${BASE_URL}/notifications/${id}/read`, {
    method: "PUT",
    headers: getHeaders()
  });
  return handleResponse(res);
};

export const deleteNotification = async (id) => {
  const res = await fetch(`${BASE_URL}/notifications/${id}`, {
    method: "DELETE",
    headers: getHeaders()
  });
  return handleResponse(res);
};