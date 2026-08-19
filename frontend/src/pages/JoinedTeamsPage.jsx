import { useEffect, useState, useRef } from "react";

const BASE_URL = "https://collab-backend-production-a2b8.up.railway.app";

async function fetchJoinedProjects(userEmail) {
  try {
    const res = await fetch(`${BASE_URL}/projects`);
    const all = await res.json();
    const joined = [];
    await Promise.all(
      all.filter(p => p.owner !== userEmail).map(async p => {
        try {
          const memRes  = await fetch(`${BASE_URL}/projects/${p.id}/members`);
          const members = await memRes.json();
          if (Array.isArray(members) && members.some(m => m.email === userEmail)) joined.push(p);
        } catch {}
      })
    );
    return joined;
  } catch { return []; }
}

const STATUS_COLORS = { active: "#06d6a0", full: "#f7c948" };
function fillPercent(p) { return Math.round((p.members / p.maxMembers) * 100); }
function getStatus(p) { return p.members >= p.maxMembers ? "full" : "active"; }

// ── Chat component ──
function TeamChat({ project, user }) {
  const [messages, setMessages] = useState([]);
  const [text, setText]         = useState("");
  const [sending, setSending]   = useState(false);
  const bottomRef               = useRef(null);

  const loadMessages = async () => {
    try {
      const res = await fetch(`${BASE_URL}/projects/${project.id}/messages`);
      const data = await res.json();
      setMessages(data);
    } catch {}
  };

  useEffect(() => {
    loadMessages();
    const id = setInterval(loadMessages, 5000);
    return () => clearInterval(id);
  }, [project.id]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const send = async () => {
    if (!text.trim()) return;
    setSending(true);
    try {
      await fetch(`${BASE_URL}/projects/${project.id}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ senderName: user.name, senderEmail: user.email, content: text.trim() })
      });
      setText("");
      loadMessages();
    } catch {}
    setSending(false);
  };

  const handleKey = (e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } };

  const formatTime = (t) => {
    if (!t) return "";
    const d = new Date(t);
    return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  return (
    <div style={{ borderTop: "1px dashed var(--border)", padding: "1rem 1.5rem" }}>
      <div style={{ fontSize: "0.72rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.7px", color: "var(--text-muted)", marginBottom: "0.75rem" }}>
        💬 Team Chat
      </div>

      {/* Messages */}
      <div style={{ height: 220, overflowY: "auto", display: "flex", flexDirection: "column", gap: "0.6rem", marginBottom: "0.75rem", paddingRight: "0.25rem" }}>
        {messages.length === 0 ? (
          <div style={{ textAlign: "center", color: "var(--text-muted)", fontSize: "0.85rem", marginTop: "2rem" }}>
            No messages yet. Say hi to your team! 👋
          </div>
        ) : messages.map((m, i) => {
          const isMe = m.senderEmail === user.email;
          return (
            <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: isMe ? "flex-end" : "flex-start" }}>
              {!isMe && (
                <div style={{ fontSize: "0.7rem", color: "var(--text-muted)", marginBottom: "0.2rem", paddingLeft: "0.5rem" }}>
                  {m.senderName}
                </div>
              )}
              <div style={{
                maxWidth: "75%", padding: "0.5rem 0.85rem", borderRadius: isMe ? "14px 14px 4px 14px" : "14px 14px 14px 4px",
                background: isMe ? "linear-gradient(135deg, #7c5cfc, #a78bfa)" : "var(--bg3)",
                color: isMe ? "#fff" : "var(--text)", fontSize: "0.88rem", lineHeight: 1.4,
                border: isMe ? "none" : "1px solid var(--border)"
              }}>
                {m.content}
              </div>
              <div style={{ fontSize: "0.65rem", color: "var(--text-muted)", marginTop: "0.2rem", paddingLeft: "0.3rem", paddingRight: "0.3rem" }}>
                {formatTime(m.sentAt)}
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div style={{ display: "flex", gap: "0.5rem" }}>
        <input
          value={text} onChange={e => setText(e.target.value)} onKeyDown={handleKey}
          placeholder="Type a message… (Enter to send)"
          style={{
            flex: 1, background: "var(--bg3)", border: "1.5px solid var(--border)",
            borderRadius: "10px", padding: "0.6rem 0.9rem", color: "var(--text)",
            fontSize: "0.88rem", outline: "none"
          }}
          onFocus={e => e.target.style.borderColor = "#7c5cfc"}
          onBlur={e => e.target.style.borderColor = "var(--border)"}
        />
        <button onClick={send} disabled={sending || !text.trim()} style={{
          background: "linear-gradient(135deg, #7c5cfc, #a78bfa)", border: "none",
          borderRadius: "10px", padding: "0.6rem 1rem", color: "#fff",
          fontWeight: 700, cursor: sending ? "not-allowed" : "pointer",
          opacity: !text.trim() ? 0.5 : 1, fontSize: "0.88rem"
        }}>
          {sending ? "…" : "Send →"}
        </button>
      </div>
    </div>
  );
}

export default function JoinedTeamsPage({ user }) {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [search, setSearch]     = useState("");
  const [expanded, setExpanded] = useState(null);
  const [chatOpen, setChatOpen] = useState(null);
  const [msg, setMsg]           = useState("");

  useEffect(() => { load(); }, []);

  const load = async () => {
    setLoading(true);
    const data = await fetchJoinedProjects(user.email);
    setProjects(data);
    setLoading(false);
  };

  const filtered = projects.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    (p.skills || "").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="page" style={{ padding: "2rem" }}>
      <div className="mesh-bg" />
      <style>{`
        .jt-card { background: var(--bg2); border: 1px solid var(--border); border-radius: 20px; overflow: hidden; transition: transform 0.2s, border-color 0.2s, box-shadow 0.2s; animation: fadeUp 0.35s ease both; }
        .jt-card:hover { transform: translateY(-3px); border-color: rgba(124,92,252,0.4); box-shadow: 0 12px 40px rgba(0,0,0,0.2); }
        .jt-card-top { padding: 1.4rem 1.5rem 1rem; }
        .jt-footer { background: var(--bg3); border-top: 1px solid var(--border); padding: 0.9rem 1.5rem; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.75rem; }
        .jt-mini-avatar { width: 26px; height: 26px; border-radius: 50%; background: linear-gradient(135deg, #7c5cfc, #f97066); display: flex; align-items: center; justify-content: center; font-size: 0.7rem; font-weight: 700; color: #fff; flex-shrink: 0; }
        .jt-expand-panel { padding: 1.25rem 1.5rem; border-top: 1px dashed var(--border); animation: fadeUp 0.2s ease; }
        .jt-detail-row { display: flex; justify-content: space-between; padding: 0.5rem 0; border-bottom: 1px solid var(--border); font-size: 0.85rem; }
        .jt-detail-row:last-child { border-bottom: none; }
        .resource-link { display: inline-flex; align-items: center; gap: 0.4rem; font-size: 0.8rem; color: #7c5cfc; text-decoration: none; background: rgba(124,92,252,0.1); padding: 0.3rem 0.7rem; border-radius: 50px; border: 1px solid rgba(124,92,252,0.25); }
        .resource-link:hover { background: rgba(124,92,252,0.2); }
        .grid-2 { display: grid; grid-template-columns: repeat(2, 1fr); gap: 1.1rem; }
        @media (max-width: 640px) { .grid-2 { grid-template-columns: 1fr; } }
        @keyframes fadeUp { from { opacity:0; transform: translateY(14px); } to { opacity:1; transform: translateY(0); } }
        @keyframes float { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-12px); } }
      `}</style>

      <div style={{ maxWidth: 900, margin: "0 auto" }}>
        {msg && <div className={`alert ${msg.startsWith("✅") ? "alert-success" : "alert-error"}`} style={{ marginBottom: "1rem" }}>{msg}</div>}

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "1rem", marginBottom: "1.5rem" }}>
          <div>
            <div className="section-title">🤝 Joined Teams</div>
            <div className="section-sub">{projects.length > 0 ? `You're part of ${projects.length} team${projects.length > 1 ? "s" : ""}` : "Projects you've joined will appear here"}</div>
          </div>
          <div style={{ position: "relative", maxWidth: 300, width: "100%" }}>
            <span style={{ position: "absolute", left: "0.8rem", top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)", pointerEvents: "none" }}>🔍</span>
            <input style={{ width: "100%", padding: "0.6rem 1rem 0.6rem 2.4rem", borderRadius: "50px", border: "1px solid var(--border)", background: "var(--bg3)", color: "var(--text)", fontSize: "0.88rem", outline: "none", boxSizing: "border-box" }}
              placeholder="Search by name or skill…" value={search} onChange={e => setSearch(e.target.value)} />
          </div>
        </div>

        {projects.length > 0 && (
          <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap", marginBottom: "1.5rem" }}>
            <span className="badge badge-purple">🤝 {projects.length} Teams</span>
            <span className="badge badge-yellow">🔥 {projects.filter(p => getStatus(p) === "active").length} Active</span>
            <span className="badge" style={{ background: "rgba(249,112,102,0.15)", color: "#f97066" }}>🎉 {projects.filter(p => getStatus(p) === "full").length} Full</span>
          </div>
        )}

        {loading ? (
          <div className="empty-state"><div className="empty-icon" style={{ animation: "pulse 1.2s infinite" }}>⏳</div><h3>Loading your teams…</h3></div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: "center", padding: "4rem 2rem" }}>
            <div style={{ fontSize: "4rem", marginBottom: "1rem", animation: "float 3s ease-in-out infinite" }}>🌱</div>
            <h3 style={{ color: "var(--text)", fontSize: "1.3rem", marginBottom: "0.5rem" }}>{search ? "No matching teams found" : "You haven't joined any teams yet"}</h3>
            <p style={{ color: "var(--text-muted)", fontSize: "0.9rem" }}>{search ? "Try a different search term." : "Browse open projects and send a join request!"}</p>
          </div>
        ) : (
          <div className="grid-2">
            {filtered.map((project, i) => {
              const status  = getStatus(project);
              const fill    = fillPercent(project);
              const isOpen  = expanded === project.id;
              const isChatOpen = chatOpen === project.id;

              return (
                <div key={project.id} className="jt-card card-glow" style={{ animationDelay: `${i * 0.06}s` }}>
                  <div className="jt-card-top">
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "1rem", flexWrap: "wrap" }}>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: "1.1rem", fontWeight: 800, marginBottom: "0.3rem", color: "var(--text)" }}>{project.name}</div>
                        <div style={{ fontSize: "0.83rem", color: "var(--text-muted)", lineHeight: 1.5 }}>{project.description || "No description provided."}</div>
                      </div>
                      <div style={{ display: "inline-flex", alignItems: "center", gap: "0.35rem", padding: "0.3rem 0.75rem", borderRadius: "50px", fontSize: "0.75rem", fontWeight: 700, background: STATUS_COLORS[status] + "22", color: STATUS_COLORS[status], border: `1px solid ${STATUS_COLORS[status]}44`, flexShrink: 0 }}>
                        <span style={{ width: 6, height: 6, borderRadius: "50%", background: STATUS_COLORS[status], display: "inline-block" }} />
                        {status === "full" ? "Full" : "Active"}
                      </div>
                    </div>

                    <div style={{ marginTop: "0.75rem" }}>
                      {(project.skills || "").split(",").map(s => s.trim()).filter(Boolean).map(s => <span key={s} className="tag">{s}</span>)}
                    </div>

                    {/* Resource link */}
                    {project.resourceUrl && (
                      <div style={{ marginTop: "0.75rem" }}>
                        <a href={project.resourceUrl} target="_blank" rel="noreferrer" className="resource-link">
                          🔗 {project.resourceUrl.includes("github") ? "GitHub Repo" : "View Resources"}
                        </a>
                      </div>
                    )}

                    <div style={{ marginTop: "0.85rem" }}>
                      <div className="flex-between" style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginBottom: "0.3rem" }}>
                        <span>Team capacity</span>
                        <span style={{ fontWeight: 700, color: fill >= 90 ? "#f97066" : "var(--text-muted)" }}>{project.members}/{project.maxMembers} members</span>
                      </div>
                      <div className="progress-bar">
                        <div className="progress-fill" style={{ width: `${fill}%`, background: fill >= 90 ? "linear-gradient(90deg, #f97066, #f7c948)" : undefined }} />
                      </div>
                    </div>
                  </div>

                  <div className="jt-footer">
                    <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", fontSize: "0.82rem", color: "var(--text-muted)" }}>
                      <div className="jt-mini-avatar">{(project.owner || "?").charAt(0).toUpperCase()}</div>
                      <span><span style={{ opacity: 0.6 }}>Led by </span><span style={{ fontWeight: 600, color: "var(--text)" }}>{project.owner}</span></span>
                    </div>
                    <div style={{ display: "flex", gap: "0.5rem" }}>
                      <button className="btn btn-secondary btn-sm" onClick={() => setChatOpen(isChatOpen ? null : project.id)} style={{ borderRadius: "8px", fontSize: "0.78rem", background: isChatOpen ? "rgba(124,92,252,0.2)" : undefined }}>
                        💬 Chat
                      </button>
                      <button className="btn btn-secondary btn-sm" onClick={() => setExpanded(isOpen ? null : project.id)} style={{ borderRadius: "8px", fontSize: "0.78rem" }}>
                        {isOpen ? "▲ Hide" : "ℹ️ Details"}
                      </button>
                    </div>
                  </div>

                  {/* Chat */}
                  {isChatOpen && <TeamChat project={project} user={user} />}

                  {/* Details */}
                  {isOpen && (
                    <div className="jt-expand-panel">
                      <div style={{ fontSize: "0.72rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.7px", color: "var(--text-muted)", marginBottom: "0.75rem" }}>Project Details</div>
                      {[
                        ["Project ID", `#${project.id}`],
                        ["Owner", project.owner || "—"],
                        ["Total Members", `${project.members} / ${project.maxMembers}`],
                        ["Required Skills", project.skills || "—"],
                        ["Status", status === "full" ? "🎉 Team Full" : "🟢 Active & Open"],
                        ["Resources", project.resourceUrl ? project.resourceUrl : "No resources added"],
                      ].map(([label, val]) => (
                        <div key={label} className="jt-detail-row">
                          <span style={{ color: "var(--text-muted)" }}>{label}</span>
                          <span style={{ fontWeight: 600, maxWidth: "60%", textAlign: "right", wordBreak: "break-all" }}>{val}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}