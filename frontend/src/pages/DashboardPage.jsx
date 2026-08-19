import { useEffect, useState, useRef } from "react";
import { getAllProjects, getJoinRequests, acceptRequest, rejectRequest, deleteProject, updateProject, updateMemberStatus } from "../services/apiService";

const BASE_URL = "https://collab-backend-production-a2b8.up.railway.app";

async function fetchTeamMembers(projectId) {
  try { const r = await fetch(`${BASE_URL}/projects/${projectId}/members`); return r.ok ? await r.json() : []; } catch { return []; }
}
async function removeTeamMember(projectId, memberId) {
  try { const r = await fetch(`${BASE_URL}/projects/${projectId}/members/${memberId}`, { method: "DELETE" }); return r.ok; } catch { return false; }
}
async function fetchJoinedProjects(userEmail) {
  try {
    const res = await fetch(`${BASE_URL}/projects`);
    const all = await res.json();
    const joined = [];
    await Promise.all(all.filter(p => p.owner !== userEmail).map(async p => {
      try {
        const r = await fetch(`${BASE_URL}/projects/${p.id}/members`);
        const members = await r.json();
        if (Array.isArray(members) && members.some(m => m.email === userEmail)) joined.push(p);
      } catch {}
    }));
    return joined;
  } catch { return []; }
}

// ── Joined Team Card ──
function JoinedTeamCard({ project, user }) {
  const [expanded, setExpanded] = useState(false);
  const [members, setMembers]   = useState([]);
  const [activeTab, setActiveTab] = useState("details");
  const [memberStatus, setMemberStatus] = useState("");
  const [updating, setUpdating]       = useState(false);
  const fill = Math.min(100, Math.round((project.members / project.maxMembers) * 100));
  const isFull = project.members >= project.maxMembers;

  const loadMembers = async () => { const m = await fetchTeamMembers(project.id); setMembers(m); };
  const toggle = () => { if (!expanded) loadMembers(); setExpanded(e => !e); };

  const updateStatus = async () => {
    if (!memberStatus.trim()) return;
    setUpdating(true);
    try {
      await updateMemberStatus(user.id, project.id, memberStatus.trim());
      alert(`Progress updated: ${memberStatus}`);
      setMemberStatus("");
    } catch (e) {
      console.error(e);
      alert("Failed to update status.");
    } finally {
      setUpdating(false);
    }
  };

  const TabBtn = ({ k, label }) => (
    <button onClick={() => setActiveTab(k)} style={{ padding:".35rem .85rem", borderRadius:"6px", border:"1px solid var(--border)", background: activeTab === k ? "var(--accent)" : "var(--bg4)", color: activeTab === k ? "#000" : "var(--text2)", fontWeight:600, fontSize:".78rem", cursor:"pointer", fontFamily:"'Outfit',sans-serif" }}>{label}</button>
  );

  return (
    <div className="card card-hover" style={{ gap:0 }}>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", gap:"1rem", flexWrap:"wrap" }}>
        <div style={{ flex:1 }}>
          <div style={{ display:"flex", alignItems:"center", gap:".6rem", marginBottom:".3rem" }}>
            <h3 style={{ fontSize:"1rem", fontWeight:700, color:"var(--text)", cursor: "pointer" }} 
              onClick={(e) => {
                e.stopPropagation();
                sessionStorage.setItem('project_details', JSON.stringify(project));
                window.dispatchEvent(new CustomEvent('changePage', { detail: 'details' }));
              }}>
              {project.name}
            </h3>
            <span className={`badge ${project.status === 'Completed' ? 'badge-blue' : (isFull ? 'badge-yellow' : 'badge-green')}`}>
              <span className="status-dot" style={{ background: project.status === 'Completed' ? 'var(--accent2)' : (isFull ? "var(--warn)" : "var(--success)") }} />
              {project.status || (isFull ? "Full" : "Active")}
            </span>
          </div>
          <p style={{ color:"var(--text2)", fontSize:".83rem", marginBottom:".5rem", lineHeight:1.5 }}>{project.description || "No description."}</p>
          <div>{(project.skills||"").split(",").map(s=>s.trim()).filter(Boolean).map(s=><span key={s} className="tag">{s}</span>)}</div>
          
          <div style={{ marginTop: "1rem", display: "flex", gap: "0.5rem", alignItems: "center" }}>
            <input 
              className="form-input" 
              style={{ fontSize: "0.75rem", padding: "0.35rem 0.6rem", flex: 1 }} 
              placeholder="Update your progress..." 
              value={memberStatus}
              onChange={e => setMemberStatus(e.target.value)}
            />
            <button className="btn btn-primary btn-sm" onClick={updateStatus} disabled={!memberStatus.trim()}>Update</button>
          </div>
        </div>
        <div style={{ display:"flex", flexDirection:"column", gap:".5rem", minWidth:140 }}>
          <div>
            <div style={{ display:"flex", justifyContent:"space-between", fontSize:".72rem", color:"var(--text2)", marginBottom:".25rem" }}>
              <span>Team</span><span style={{ fontWeight:700 }}>{project.members}/{project.maxMembers}</span>
            </div>
            <div className="progress-bar"><div className="progress-fill" style={{ width:`${fill}%` }} /></div>
          </div>
          <div style={{ display:"flex", gap:".4rem" }}>
            <button className="btn btn-secondary btn-sm" onClick={toggle} style={{ flex:1 }}>{expanded ? "Hide" : "Details"}</button>
          </div>
        </div>
      </div>

      {expanded && (
        <div style={{ marginTop:"1rem", borderTop:"1px solid var(--border)", paddingTop:"1rem" }}>
          <div style={{ display:"flex", gap:".4rem", marginBottom:"1rem" }}>
            <TabBtn k="details" label="Details" />
            <TabBtn k="members" label="Members" />
          </div>

          {activeTab === "details" && (
            <div>
              {[["Project ID",`#${project.id}`],["Owner",project.owner],["Skills",project.skills||"—"],["Status",isFull?"Team Full":"Active & Open"]].map(([l,v]) => (
                <div key={l} style={{ display:"flex", justifyContent:"space-between", padding:".5rem 0", borderBottom:"1px solid var(--border)", fontSize:".85rem" }}>
                  <span style={{ color:"var(--text2)" }}>{l}</span>
                  <span style={{ fontWeight:600 }}>{v}</span>
                </div>
              ))}
            </div>
          )}

          {activeTab === "members" && (
            members.length === 0
              ? <p style={{ color:"var(--text2)", fontSize:".85rem", textAlign:"center", padding:"1rem 0" }}>No members loaded.</p>
              : <div style={{ display:"flex", flexDirection:"column", gap:".5rem" }}>
                  {members.map(m => (
                    <div key={m.id} style={{ display:"flex", flexDirection:"column", background:"var(--bg3)", borderRadius:"var(--radius-sm)", padding:".85rem 1rem", border:"1px solid var(--border)", gap:".5rem" }}>
                      <div style={{ display:"flex", alignItems:"center", gap:".75rem" }}>
                        <div style={{ width:32, height:32, borderRadius:"50%", background:"linear-gradient(135deg,var(--accent),var(--accent2))", display:"flex", alignItems:"center", justifyContent:"center", fontWeight:700, color:"#000", fontSize:".82rem", flexShrink:0 }}>
                          {(m.name||"?").charAt(0).toUpperCase()}
                        </div>
                        <div style={{ flex:1 }}>
                          <div style={{ fontWeight:600, fontSize:".88rem" }}>{m.name}</div>
                          <div style={{ color:"var(--text2)", fontSize:".75rem" }}>{m.email}</div>
                        </div>
                        {m.skill && <span className="tag">{m.skill}</span>}
                      </div>
                      {m.statusMessage && (
                        <div style={{ fontSize:".78rem", background:"var(--bg4)", padding:".5rem .75rem", borderRadius:"6px", borderLeft:"3px solid var(--accent)", color:"var(--text)" }}>
                          <span style={{ fontWeight:700, color:"var(--accent)", marginRight:".4rem" }}>Status:</span>
                          {m.statusMessage}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
          )}
        </div>
      )}
    </div>
  );
}

// ── STAT CARD ──
function StatCard({ value, label, accent }) {
  return (
    <div style={{ background:"var(--bg3)", border:"1px solid var(--border)", borderRadius:"var(--radius)", padding:"1.25rem 1.5rem" }}>
      <div style={{ fontSize:"1.75rem", fontWeight:800, letterSpacing:"-1px", color: accent || "var(--text)" }}>{value}</div>
      <div style={{ fontSize:".72rem", fontWeight:600, color:"var(--text2)", textTransform:"uppercase", letterSpacing:".5px", marginTop:".25rem" }}>{label}</div>
    </div>
  );
}

// ── MAIN DASHBOARD ──
export default function DashboardPage({ user }) {
  const [myProjects, setMyProjects]       = useState([]);
  const [joinedProjects, setJoinedProjects] = useState([]);
  const [requestsMap, setRequestsMap]     = useState({});
  const [membersMap, setMembersMap]       = useState({});
  const [loading, setLoading]             = useState(true);
  const [expandedId, setExpandedId]       = useState(null);
  const [activeTab, setActiveTab]         = useState({});
  const [actionMsg, setActionMsg]         = useState("");
  const [mainTab, setMainTab]             = useState("my");

  useEffect(() => { load(); }, []);

  const load = async () => {
    setLoading(true);
    const [all, joined] = await Promise.all([getAllProjects(), fetchJoinedProjects(user.email)]);
    const mine = all.filter(p => p.owner === user.email);
    setMyProjects(mine);
    setJoinedProjects(joined);
    const reqMap = {}, memMap = {};
    await Promise.all(mine.map(async p => {
      reqMap[p.id] = await getJoinRequests(p.id);
      memMap[p.id] = await fetchTeamMembers(p.id);
    }));
    setRequestsMap(reqMap);
    setMembersMap(memMap);
    setLoading(false);
  };

  const flash = (msg) => { setActionMsg(msg); setTimeout(() => setActionMsg(""), 2500); };
  const handleAccept = async (project, req) => { await acceptRequest(project.id, req); flash(`${req.name} accepted`); load(); };
  const handleReject = async (project, req) => { await rejectRequest(project.id, req); flash(`${req.name} rejected`); load(); };
  const handleDelete = async (id) => { if (!confirm("Delete this project?")) return; await deleteProject(id); load(); };
  const handleRemoveMember = async (project, member) => {
    if (!confirm(`Remove ${member.name}?`)) return;
    await removeTeamMember(project.id, member.id);
    load();
  };

  const toggleExpand = (id) => setExpandedId(expandedId === id ? null : id);
  const toggleTab = (proj, tab) => setActiveTab({ ...activeTab, [proj]: tab });

  const handleUpdate = async (id, data) => {
    await updateProject(id, data);
    load();
  };

  const ProjectCard = ({ p, onUpdate }) => {
    const [editing, setEditing] = useState(false);
    const [form, setForm] = useState({ name: p.name, description: p.description, skills: p.skills, status: p.status });
    const reqs = requestsMap[p.id] || [];
    const mems = membersMap[p.id] || [];
    const isExpanded = expandedId === p.id;
    const currentTab = activeTab[p.id] || "requests";
    const fill = Math.min(100, Math.round(((mems.length+1) / p.maxMembers) * 100));

    const handleEdit = () => { setEditing(true); };
    const handleCancel = () => { setEditing(false); setForm({ name: p.name, description: p.description, skills: p.skills, status: p.status }); };
    const handleSave = () => { onUpdate(p.id, form); setEditing(false); };
    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    return (
      <div className="card card-hover" style={{ gap:0 }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", gap:"1rem", flexWrap:"wrap" }}>
          <div style={{ flex:1 }}>
            {editing ? (
              <input className="form-input" name="name" value={form.name} onChange={handleChange} style={{ fontSize:"1rem", fontWeight:700, marginBottom:".3rem" }} />
            ) : (
              <h3 style={{ fontSize:"1rem", fontWeight:700, color:"var(--text)" }}>{p.name}</h3>
            )}
            {editing ? (
              <textarea className="form-input" name="description" value={form.description} onChange={handleChange} style={{ fontSize:".83rem", marginBottom:".5rem", lineHeight:1.5, minHeight:60 }} />
            ) : (
              <p style={{ color:"var(--text2)", fontSize:".83rem", marginBottom:".5rem", lineHeight:1.5 }}>{p.description || "No description."}</p>
            )}
            {editing ? (
              <input className="form-input" name="skills" value={form.skills} onChange={handleChange} style={{ fontSize:".83rem", marginBottom:".5rem" }} />
            ) : (
              <div>{(p.skills||"").split(",").map(s=>s.trim()).filter(Boolean).map(s=><span key={s} className="tag">{s}</span>)}</div>
            )}
          </div>
          <div style={{ display:"flex", flexDirection:"column", gap:".5rem", minWidth:140 }}>
            <div>
              <div style={{ display:"flex", justifyContent:"space-between", fontSize:".72rem", color:"var(--text2)", marginBottom:".25rem" }}>
                <span>Team</span><span style={{ fontWeight:700 }}>{mems.length+1}/{p.maxMembers}</span>
              </div>
              <div className="progress-bar"><div className="progress-fill" style={{ width:`${fill}%` }} /></div>
            </div>
            <div style={{ display:"flex", gap:".4rem" }}>
              <button className="btn btn-secondary btn-sm" onClick={() => toggleExpand(p.id)} style={{ flex:1 }}>{isExpanded ? "Hide" : "Manage"}</button>
              {editing ? (
                <button className="btn btn-success btn-sm" onClick={handleSave}>Save</button>
              ) : (
                <button className="btn btn-secondary btn-sm" onClick={handleEdit}>Edit</button>
              )}
            </div>
          </div>
        </div>

        {isExpanded && (
          <div style={{ marginTop:"1rem", borderTop:"1px solid var(--border)", paddingTop:"1rem" }}>
            <div style={{ display:"flex", gap:".4rem", marginBottom:"1rem" }}>
              <button onClick={() => toggleTab(p.id, "requests")} className={`tab-btn ${currentTab === "requests" ? "active" : ""}`}>Requests ({reqs.length})</button>
              <button onClick={() => toggleTab(p.id, "members")} className={`tab-btn ${currentTab === "members" ? "active" : ""}`}>Members ({mems.length})</button>
              <button onClick={() => toggleTab(p.id, "settings")} className={`tab-btn ${currentTab === "settings" ? "active" : ""}`}>Settings</button>
            </div>

            {currentTab === "requests" && (
              reqs.length > 0 ? (
                <div style={{ display:"flex", flexDirection:"column", gap:".5rem" }}>
                  {reqs.map(r => (
                    <div key={r.id} className="list-item">
                      <div style={{ flex:1 }}>
                        <div style={{ fontWeight:600, fontSize:".88rem" }}>{r.name}</div>
                        <div style={{ color:"var(--text2)", fontSize:".75rem" }}>{r.email}</div>
                      </div>
                      <div style={{ display:"flex", gap:".5rem" }}>
                        <button className="btn btn-success btn-sm" onClick={() => handleAccept(p, r)}>Accept</button>
                        <button className="btn btn-danger btn-sm" onClick={() => handleReject(p, r)}>Reject</button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : <p className="empty-state">No pending requests.</p>
            )}

            {currentTab === "members" && (
              mems.length > 0 ? (
                <div style={{ display:"flex", flexDirection:"column", gap:".5rem" }}>
                  {mems.map(m => (
                    <div key={m.id} className="list-item">
                      <div style={{ flex:1 }}>
                        <div style={{ fontWeight:600, fontSize:".88rem" }}>{m.name}</div>
                        <div style={{ color:"var(--text2)", fontSize:".75rem" }}>{m.email}</div>
                      </div>
                      <button className="btn btn-danger btn-sm" onClick={() => handleRemoveMember(p, m)}>Remove</button>
                    </div>
                  ))}
                </div>
              ) : <p className="empty-state">No other members yet.</p>
            )}

            {currentTab === "settings" && (
              <div style={{ display:"flex", flexDirection:"column", gap:"1rem" }}>
                <div className="form-group">
                  <label className="form-label">Project Status</label>
                  <select className="form-select" name="status" value={form.status} onChange={handleChange}>
                    <option value="Active">Active</option>
                    <option value="Completed">Completed</option>
                    <option value="Archived">Archived</option>
                  </select>
                </div>
                <button className="btn btn-primary" onClick={handleSave}>Save Settings</button>
                <hr style={{ border:0, borderTop:"1px solid var(--border)" }} />
                <button className="btn btn-danger" onClick={() => handleDelete(p.id)}>Delete Project</button>
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="dashboard-page">
      <header className="dashboard-header">
        <h1>Dashboard</h1>
        <div style={{ color:"var(--text2)", fontSize:".9rem" }}>Welcome back, {user.name}</div>
        {actionMsg && <div className="flash-msg">{actionMsg}</div>}
      </header>

      <div className="dashboard-stats">
        <StatCard value={myProjects.length} label="Projects Created" accent="var(--accent)" />
        <StatCard value={joinedProjects.length} label="Teams Joined" accent="var(--accent2)" />
        <StatCard value={myProjects.reduce((acc,p) => acc + (requestsMap[p.id]?.length || 0), 0)} label="Pending Requests" />
      </div>

      <div className="main-tabs">
        <button onClick={() => setMainTab("my")} className={mainTab === "my" ? "active" : ""}>My Projects ({myProjects.length})</button>
        <button onClick={() => setMainTab("joined")} className={mainTab === "joined" ? "active" : ""}>My Teams ({joinedProjects.length})</button>
      </div>

      {loading ? (
        <div style={{ textAlign:"center", padding:"3rem", color:"var(--text2)" }}>Loading...</div>
      ) : (
        <div className="projects-grid">
          {mainTab === "my" && (
            myProjects.length > 0
              ? myProjects.map(p => <ProjectCard key={p.id} p={p} onUpdate={handleUpdate} />)
              : <p className="empty-state">You haven’t created any projects yet.</p>
          )}
          {mainTab === "joined" && (
            joinedProjects.length > 0
              ? joinedProjects.map(p => <JoinedTeamCard key={p.id} project={p} user={user} />)
              : <p className="empty-state">You haven’t joined any teams yet.</p>
          )}
        </div>
      )}
    </div>
  );
}