import { useEffect, useState } from "react";
import { getAllProjects, deleteProject } from "../services/apiService";
import JoinModal from "../components/JoinModal";

const BASE_URL = "https://collab-backend-production-a2b8.up.railway.app";

export default function ProjectListPage({ user }) {
  const [projects, setProjects]           = useState([]);
  const [filtered, setFiltered]           = useState([]);
  const [search, setSearch]               = useState("");
  const [selectedProject, setSelectedProject] = useState(null);
  const [loading, setLoading]             = useState(true);
  const [appliedIds, setAppliedIds]       = useState(new Set());
  const [memberIds, setMemberIds]         = useState(new Set());
  const [resourceEdit, setResourceEdit]   = useState(null); // projectId being edited
  const [resourceVal, setResourceVal]     = useState("");
  const [savingResource, setSavingResource] = useState(false);

  useEffect(() => { load(); }, []);

  useEffect(() => {
    const q = search.toLowerCase();
    setFiltered(projects.filter(p =>
      p.name.toLowerCase().includes(q) ||
      (p.skills || "").toLowerCase().includes(q) ||
      (p.description || "").toLowerCase().includes(q)
    ));
  }, [search, projects]);

  const load = async () => {
    setLoading(true);
    const data = await getAllProjects();
    setProjects(data);
    setFiltered(data);
    const applied = new Set();
    const member  = new Set();
    await Promise.all(data.map(async p => {
      try {
        const reqRes  = await fetch(`${BASE_URL}/projects/${p.id}/requests`);
        const reqs    = await reqRes.json();
        if (Array.isArray(reqs) && reqs.some(r => r.email === user.email)) applied.add(p.id);
        const memRes  = await fetch(`${BASE_URL}/projects/${p.id}/members`);
        const members = await memRes.json();
        if (Array.isArray(members) && members.some(m => m.email === user.email)) member.add(p.id);
      } catch {}
    }));
    setAppliedIds(applied);
    setMemberIds(member);
    setLoading(false);
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this project?")) return;
    await deleteProject(id);
    load();
  };

  const saveResource = async (projectId) => {
    setSavingResource(true);
    try {
      await fetch(`${BASE_URL}/projects/${projectId}/resource`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resourceUrl: resourceVal })
      });
      setResourceEdit(null);
      load();
    } catch {}
    setSavingResource(false);
  };

  const fillPct = (p) => Math.min(100, Math.round((p.members / p.maxMembers) * 100));

  return (
    <div className="page" style={{ padding: "2rem" }}>
      <div className="mesh-bg" />
      <style>{`
        .proj-card { background: var(--bg2); border: 1px solid var(--border); border-radius: 20px; padding: 1.4rem 1.5rem; display: flex; flex-direction: column; gap: 0.85rem; transition: transform 0.2s, border-color 0.2s, box-shadow 0.2s; animation: fadeUp 0.35s ease both; }
        .proj-card:hover { transform: translateY(-4px); border-color: rgba(124,92,252,0.4); box-shadow: 0 12px 40px rgba(0,0,0,0.2); }
        .proj-name { font-size: 1.05rem; font-weight: 800; color: var(--text); }
        .proj-desc { font-size: 0.83rem; color: var(--text-muted); line-height: 1.5; }
        .resource-link { display: inline-flex; align-items: center; gap: 0.4rem; font-size: 0.8rem; color: #7c5cfc; text-decoration: none; background: rgba(124,92,252,0.1); padding: 0.3rem 0.7rem; border-radius: 50px; border: 1px solid rgba(124,92,252,0.25); transition: all 0.15s; }
        .resource-link:hover { background: rgba(124,92,252,0.2); }
        @keyframes fadeUp { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: translateY(0); } }
      `}</style>

      <div style={{ maxWidth: 1100, margin: "0 auto" }}>
        <div className="flex-between" style={{ marginBottom: "1.5rem", flexWrap: "wrap", gap: "1rem" }}>
          <div>
            <div className="section-title">🚀 Projects</div>
            <div className="section-sub">Find a project that matches your skills</div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
            <input className="form-input" style={{ width: 260 }}
              placeholder="🔍 Search projects or skills…"
              value={search} onChange={e => setSearch(e.target.value)} />
            <span className="badge badge-purple">{filtered.length} projects</span>
            <button className="btn btn-primary" onClick={() => window.dispatchEvent(new CustomEvent('changePage', { detail: 'create' }))}>
              + New Project
            </button>
          </div>
          
        </div>

        {loading ? (
          <div className="empty-state">
            <div style={{ width: 40, height: 40, border: "3px solid var(--bg3)", borderTopColor: "var(--primary)", borderRadius: "50%", animation: "spin 1s linear infinite", margin: "0 auto 1rem" }} />
            <h3>Loading projects…</h3>
          </div>
        ) : filtered.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">🔭</div>
            <h3>No projects found</h3>
            <p>Try a different search, or be the first to create one!</p>
          </div>
        ) : (
          <div className="grid-3">
            {filtered.map((p, i) => {
              const isOwner    = p.owner === user.email;
              const isMember   = memberIds.has(p.id);
              const hasApplied = appliedIds.has(p.id);
              const fill       = fillPct(p);
              const isFull     = p.members >= p.maxMembers;
              const isEditingResource = resourceEdit === p.id;

              return (
                <div key={p.id} className="proj-card card-glow" style={{ animationDelay: `${i * 0.05}s`, cursor: "pointer" }}
                  onClick={() => {
                    sessionStorage.setItem('project_details', JSON.stringify(p));
                    window.dispatchEvent(new CustomEvent('changePage', { detail: 'details' }));
                  }}>

                  {/* Name + badges */}
                  <div>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "0.5rem" }}>
                      <div className="proj-name">{p.name}</div>
                      <div style={{ display: "flex", flexDirection: "column", gap: "0.25rem", alignItems: "flex-end" }}>
                        {isOwner && <span className="badge badge-purple" style={{ fontSize: "0.7rem", flexShrink: 0 }}>👑 Owner</span>}
                        {isMember && <span className="badge" style={{ fontSize: "0.7rem", flexShrink: 0, background: "rgba(6,214,160,0.15)", color: "#06d6a0" }}>✅ Member</span>}
                        <span className={`badge ${p.status === 'Completed' ? 'badge-blue' : 'badge-green'}`} style={{ fontSize: "0.65rem" }}>
                          {p.status || (p.members >= p.maxMembers ? "Full" : "Active")}
                        </span>
                      </div>
                    </div>
                    <div className="proj-desc" style={{ marginTop: "0.35rem" }}>{p.description || "No description provided."}</div>
                  </div>

                  {/* Skills */}
                  <div>{(p.skills || "").split(",").map(s => s.trim()).filter(Boolean).map(s => <span key={s} className="tag">{s}</span>)}</div>

                  {/* Resource link */}
                  <div>
                    {isOwner ? (
                      isEditingResource ? (
                        <div style={{ display: "flex", gap: "0.5rem" }}>
                          <input
                            className="form-input"
                            style={{ fontSize: "0.8rem", padding: "0.4rem 0.7rem", flex: 1 }}
                            placeholder="https://github.com/..."
                            value={resourceVal}
                            onChange={e => setResourceVal(e.target.value)}
                          />
                          <button className="btn btn-primary btn-sm" onClick={() => saveResource(p.id)} disabled={savingResource}>
                            {savingResource ? "…" : "Save"}
                          </button>
                          <button className="btn btn-secondary btn-sm" onClick={() => setResourceEdit(null)}>✕</button>
                        </div>
                      ) : (
                        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", flexWrap: "wrap" }}>
                          {p.resourceUrl ? (
                            <a href={p.resourceUrl} target="_blank" rel="noreferrer" className="resource-link">
                              🔗 {p.resourceUrl.includes("github") ? "GitHub Repo" : "Resource Link"}
                            </a>
                          ) : null}
                          <button className="btn btn-secondary btn-sm" style={{ fontSize: "0.75rem", padding: "0.3rem 0.6rem" }}
                            onClick={() => { setResourceEdit(p.id); setResourceVal(p.resourceUrl || ""); }}>
                            {p.resourceUrl ? "✏️ Edit Link" : "🔗 Add Resource"}
                          </button>
                        </div>
                      )
                    ) : p.resourceUrl ? (
                      <a href={p.resourceUrl} target="_blank" rel="noreferrer" className="resource-link">
                        🔗 {p.resourceUrl.includes("github") ? "GitHub Repo" : "View Resources"}
                      </a>
                    ) : null}
                  </div>

                  {/* Progress */}
                  <div>
                    <div className="flex-between" style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginBottom: "0.3rem" }}>
                      <span>Team capacity</span>
                      <span style={{ fontWeight: 700, color: fill >= 90 ? "#f97066" : "var(--text-muted)" }}>
                        {p.members}/{p.maxMembers} members
                      </span>
                    </div>
                    <div className="progress-bar">
                      <div className="progress-fill" style={{ width: `${fill}%`, background: fill >= 90 ? "linear-gradient(90deg, #f97066, #f7c948)" : undefined }} />
                    </div>
                  </div>

                  <div className="proj-desc">👤 {p.owner}</div>

                  {/* Action */}
                  <div style={{ marginTop: "auto" }}>
                    {isOwner ? (
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(p.id)} style={{ width: "100%", borderRadius: "10px" }}>🗑 Delete Project</button>
                    ) : isMember ? (
                      <button disabled style={{ width: "100%", padding: "0.55rem", borderRadius: "10px", background: "rgba(6,214,160,0.12)", color: "#06d6a0", border: "1px solid rgba(6,214,160,0.3)", fontWeight: 700, fontSize: "0.88rem", cursor: "default" }}>✅ Already a Member</button>
                    ) : hasApplied ? (
                      <button disabled style={{ width: "100%", padding: "0.55rem", borderRadius: "10px", background: "rgba(124,92,252,0.12)", color: "#7c5cfc", border: "1px solid rgba(124,92,252,0.3)", fontWeight: 700, fontSize: "0.88rem", cursor: "default" }}>⏳ Request Pending</button>
                    ) : isFull ? (
                      <button disabled style={{ width: "100%", padding: "0.55rem", borderRadius: "10px", background: "rgba(247,201,72,0.12)", color: "#f7c948", border: "1px solid rgba(247,201,72,0.3)", fontWeight: 700, fontSize: "0.88rem", cursor: "default" }}>🎉 Team Full</button>
                    ) : (
                      <button className="btn btn-primary btn-sm" onClick={() => setSelectedProject(p)} style={{ width: "100%", borderRadius: "10px" }}>🚀 Apply to Join</button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {selectedProject && (
        <JoinModal project={selectedProject} user={user} onClose={() => { setSelectedProject(null); load(); }} />
      )}
    </div>
  );
}