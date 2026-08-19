import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import FilesTab from "../components/FilesTab";
import TasksTab from "../components/TasksTab";
import { updateProject } from "../services/apiService";

const BASE_URL = "https://collab-backend-production-a2b8.up.railway.app";

export default function ProjectDetails({ user }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [project, setProject] = useState(location.state || JSON.parse(sessionStorage.getItem('project_details')));
  const [members, setMembers] = useState([]);
  const [activeTab, setActiveTab] = useState("overview");
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    if (!project) {
      window.dispatchEvent(new CustomEvent('changePage', { detail: 'projects' }));
      return;
    }
    loadMembers();
  }, [project]);

  const loadMembers = async () => {
    try {
      const r = await fetch(`${BASE_URL}/projects/${project.id}/members`);
      if (r.ok) setMembers(await r.json());
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const toggleStatus = async () => {
    const next = project.status === 'Completed' ? 'Active' : 'Completed';
    setUpdating(true);
    try {
      const updated = await updateProject(project.id, { ...project, status: next });
      setProject(updated);
      sessionStorage.setItem('project_details', JSON.stringify(updated));
      // No alert needed if success is obvious from UI update
    } catch (e) {
      console.error("Failed to update status:", e);
      alert(`Error: ${e.message || "Could not update project status"}`);
    } finally {
      setUpdating(false);
    }
  };

  if (!project) return null;

  const skills = (project.skills || "").split(",").map(s => s.trim()).filter(Boolean);
  const skillCounts = skills.reduce((acc, s) => {
    acc[s] = (acc[s] || 0) + 1;
    return acc;
  }, {});

  const totalSkills = skills.length;
  
  // Pie chart calculation helper
  let cumulativePercentage = 0;
  const colors = ["#2dd4bf", "#818cf8", "#f472b6", "#fbbf24", "#34d399", "#f87171"];

  const fillPct = Math.round((project.members / project.maxMembers) * 100);

  return (
    <div className="page" style={{ padding: "2rem" }}>
      <div className="mesh-bg" />
      <div style={{ maxWidth: 1000, margin: "0 auto" }}>
        
        <div className="flex-between" style={{ marginBottom: "1.5rem" }}>
          <button className="btn btn-secondary btn-sm" 
            onClick={() => window.dispatchEvent(new CustomEvent('changePage', { detail: 'projects' }))}>
            ← Back to Projects
          </button>
          
          {project.owner === user.email && (
            <button 
              className={`btn btn-sm ${project.status === 'Completed' ? 'btn-secondary' : 'btn-primary'}`}
              onClick={toggleStatus}
              disabled={updating}
            >
              {updating ? (
                <span style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                   <span style={{ width: 14, height: 14, border: "2px solid rgba(255,255,255,0.3)", borderTopColor: "#fff", borderRadius: "50%", display: "inline-block", animation: "spin 0.7s linear infinite" }} />
                   Saving...
                </span>
              ) : (project.status === 'Completed' ? "Re-open Project" : "Mark as Completed")}
            </button>
          )}
        </div>

        <div className="card" style={{ marginBottom: "1.5rem" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "1rem" }}>
            <div style={{ flex: 1 }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "0.5rem" }}>
                <h1 className="section-title" style={{ margin: 0 }}>{project.name}</h1>
                <span className={`badge ${project.status === 'Completed' ? 'badge-blue' : (project.members >= project.maxMembers ? 'badge-yellow' : 'badge-green')}`}>
                  {project.status || (project.members >= project.maxMembers ? 'Full' : 'Active')}
                </span>
              </div>
              <p className="section-sub" style={{ fontSize: "1rem" }}>{project.description}</p>
            </div>
            <div style={{ minWidth: 200 }}>
              <div className="flex-between" style={{ fontSize: "0.85rem", marginBottom: "0.5rem" }}>
                <span>Capacity</span>
                <span style={{ fontWeight: 700 }}>{project.members} / {project.maxMembers}</span>
              </div>
              <div className="progress-bar"><div className="progress-fill" style={{ width: `${fillPct}%` }} /></div>
            </div>
          </div>
        </div>

        <div style={{ display: "flex", gap: "0.5rem", marginBottom: "1.5rem", background: "var(--bg3)", padding: "0.3rem", borderRadius: "var(--radius-sm)", width: "fit-content" }}>
          {["overview", "members", "tasks", "files", "skills"].map(t => (
            <button key={t} onClick={() => setActiveTab(t)}
              className={`btn ${activeTab === t ? 'btn-primary' : 'btn-ghost'}`}
              style={{ padding: "0.5rem 1.25rem", textTransform: "capitalize" }}>
              {t}
            </button>
          ))}
        </div>

        <div className="grid-2">
          {activeTab === "overview" && (
            <div className="card">
              <h3 style={{ marginBottom: "1rem" }}>Project Overview</h3>
              <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                <div>
                  <label style={{ fontSize: "0.75rem", color: "var(--text2)", textTransform: "uppercase", fontWeight: 700 }}>Owner</label>
                  <div style={{ fontWeight: 600 }}>{project.owner}</div>
                </div>
                <div>
                  <label style={{ fontSize: "0.75rem", color: "var(--text2)", textTransform: "uppercase", fontWeight: 700 }}>Status</label>
                  <div style={{ fontWeight: 600 }}>{project.status || (project.members >= project.maxMembers ? "Team Full" : "Recruiting")}</div>
                </div>
                <div>
                  <label style={{ fontSize: "0.75rem", color: "var(--text2)", textTransform: "uppercase", fontWeight: 700 }}>Resources</label>
                  <div>
                    {project.resourceUrl ? (
                      <a href={project.resourceUrl} target="_blank" rel="noreferrer" className="btn btn-secondary btn-sm" style={{ marginTop: "0.5rem" }}>
                        View Resources
                      </a>
                    ) : "No resources linked."}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === "members" && (
            <div className="card" style={{ gridColumn: "1 / -1" }}>
              <h3>Team Members ({members.length})</h3>
              <div className="grid-3" style={{ marginTop: "1rem" }}>
                {members.map(m => (
                  <div key={m.id} style={{ background: "var(--bg3)", padding: "1rem", borderRadius: "var(--radius-sm)", border: "1px solid var(--border)", display: "flex", alignItems: "center", gap: "0.75rem" }}>
                    <div style={{ width: 40, height: 40, borderRadius: "50%", background: "linear-gradient(135deg, var(--accent), var(--accent2))", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, color: "#000" }}>
                      {(m.name || m.email).charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <div style={{ fontWeight: 700 }}>{m.name || "Anonymous"}</div>
                      <div style={{ fontSize: "0.75rem", color: "var(--text2)" }}>{m.email}</div>
                    </div>
                  </div>
                ))}
                {members.length === 0 && <p style={{ gridColumn: "1 / -1", textAlign: "center", color: "var(--text2)", padding: "2rem" }}>No members yet.</p>}
              </div>
            </div>
          )}

          {activeTab === "tasks" && (
            <div className="card" style={{ gridColumn: "1 / -1" }}>
              <TasksTab project={project} user={user} members={members} />
            </div>
          )}

          {activeTab === "files" && (
            <div className="card" style={{ gridColumn: "1 / -1" }}>
              <FilesTab project={project} user={user} members={members} />
            </div>
          )}

          {activeTab === "skills" && (
            <div className="card" style={{ gridColumn: "1 / -1" }}>
              <h3>Project Skills Distribution</h3>
              <div style={{ display: "flex", alignItems: "center", gap: "4rem", marginTop: "2rem", flexWrap: "wrap", justifyContent: "center" }}>
                <div style={{ position: "relative", width: 240, height: 240 }}>
                  <svg viewBox="0 0 100 100" style={{ transform: "rotate(-90deg)", borderRadius: "50%", width: "100%", height: "100%" }}>
                    {Object.entries(skillCounts).map(([skill, count], i) => {
                      const percentage = (count / totalSkills) * 100;
                      const strokeDasharray = `${percentage} 100`;
                      const strokeDashoffset = -cumulativePercentage;
                      cumulativePercentage += percentage;
                      return (
                        <circle
                          key={skill}
                          r="25"
                          cx="50"
                          cy="50"
                          fill="transparent"
                          stroke={colors[i % colors.length]}
                          strokeWidth="50"
                          strokeDasharray={strokeDasharray}
                          strokeDashoffset={strokeDashoffset}
                          style={{ transition: "all 0.5s ease" }}
                        />
                      );
                    })}
                  </svg>
                  {/* Center hole for donut style if desired, or keep as pie */}
                  <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%, -50%)", width: "40%", height: "40%", background: "var(--bg2)", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "inset 0 2px 10px rgba(0,0,0,0.1)" }}>
                    <div style={{ textAlign: "center" }}>
                      <div style={{ fontSize: "1.5rem", fontWeight: 800, color: "var(--text)" }}>{totalSkills}</div>
                      <div style={{ fontSize: "0.6rem", color: "var(--text2)", textTransform: "uppercase" }}>Skills</div>
                    </div>
                  </div>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: "1rem", minWidth: 200 }}>
                  {Object.entries(skillCounts).map(([skill, count], i) => (
                    <div key={skill} style={{ display: "flex", alignItems: "center", gap: "1rem", padding: "0.5rem", borderRadius: "8px", background: "var(--bg3)", border: "1px solid var(--border)" }}>
                      <div style={{ width: 14, height: 14, borderRadius: "3px", background: colors[i % colors.length] }} />
                      <div style={{ flex: 1, fontWeight: 600, fontSize: "0.9rem" }}>{skill}</div>
                      <div style={{ background: "var(--bg4)", padding: "2px 8px", borderRadius: "10px", fontSize: "0.75rem", fontWeight: 700, color: "var(--accent)" }}>
                        {Math.round((count / totalSkills) * 100)}%
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}