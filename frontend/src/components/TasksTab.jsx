import React, { useState, useEffect } from 'react';
import { getTasksByProject, createTask, updateTask, deleteTask } from '../services/apiService';

export default function TasksTab({ project, user }) {
  const [tasks, setTasks] = useState([]);
  const [newTask, setNewTask] = useState({ title: '', assignedTo: '' });

  useEffect(() => {
    loadTasks();
  }, [project.id]);

  const loadTasks = async () => {
    const fetchedTasks = await getTasksByProject(project.id);
    setTasks(fetchedTasks);
  };

  const handleCreateTask = async () => {
    if (!newTask.title) return;
    await createTask({ ...newTask, projectId: project.id, status: 'To Do' });
    setNewTask({ title: '', assignedTo: '' });
    loadTasks();
  };

  const handleUpdateTask = async (taskId, newStatus) => {
    await updateTask(taskId, { status: newStatus });
    loadTasks();
  };

  const handleDeleteTask = async (taskId) => {
    await deleteTask(taskId);
    loadTasks();
  };

  return (
    <div className="p-4">
      <h3 className="text-xl font-bold mb-4">Tasks</h3>
      <div className="mb-4 flex space-x-2">
        <input
          type="text"
          placeholder="New task title"
          value={newTask.title}
          onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
          className="w-full px-3 py-2 border border-gray-300 rounded-md"
        />
        <input
          type="text"
          placeholder="Assign to (email)"
          value={newTask.assignedTo}
          onChange={(e) => setNewTask({ ...newTask, assignedTo: e.target.value })}
          className="w-full px-3 py-2 border border-gray-300 rounded-md"
        />
        <button onClick={handleCreateTask} className="px-4 py-2 bg-blue-600 text-white rounded-md">Add Task</button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {['To Do', 'In Progress', 'Done'].map(status => (
          <div key={status} className="bg-gray-100 p-4 rounded-lg">
            <h4 className="font-semibold mb-2">{status}</h4>
            <div className="space-y-2">
              {tasks.filter(t => t.status === status).map(task => (
                <div key={task.id} className="bg-white p-2 rounded-md shadow-sm">
                  <p>{task.title}</p>
                  <p className="text-sm text-gray-500">{task.assignedTo}</p>
                  <div className="mt-2 flex justify-end space-x-1">
                    <button onClick={() => handleUpdateTask(task.id, 'To Do')} className="text-xs bg-gray-200 px-1 rounded">To Do</button>
                    <button onClick={() => handleUpdateTask(task.id, 'In Progress')} className="text-xs bg-yellow-200 px-1 rounded">In Progress</button>
                    <button onClick={() => handleUpdateTask(task.id, 'Done')} className="text-xs bg-green-200 px-1 rounded">Done</button>
                    <button onClick={() => handleDeleteTask(task.id)} className="text-xs bg-red-200 px-1 rounded">Delete</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
