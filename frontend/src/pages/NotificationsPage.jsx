import { useEffect, useState, useCallback } from "react";
import { getNotifications, markNotificationRead, deleteNotification } from "../services/apiService";

function timeAgo(dateStr) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1)  return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24)  return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

const TYPE_META = {
  join_request: { color: "var(--accent2)",  label: "Join Request" },
  accepted:     { color: "var(--success)",   label: "Accepted"     },
  rejected:     { color: "var(--danger)",    label: "Rejected"     },
  team_full:    { color: "var(--warn)",      label: "Team Full"    },
  system:       { color: "var(--accent)",    label: "System"       },
};

const TypeIcon = ({ type }) => {
  const icons = {
    join_request: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="19" y1="8" x2="19" y2="14"/><line x1="22" y1="11" x2="16" y2="11"/></svg>,
    accepted:     <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>,
    rejected:     <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>,
    team_full:    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>,
    system:       <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg>,
  };
  return icons[type] || icons.system;
};

export default function NotificationsPage({ user }) {
  const [notifs, setNotifs]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter]   = useState("all");

  const fetchNotifs = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getNotifications(user.email);
      setNotifs(data.map(n => ({
        ...n,
        type: n.message.toLowerCase().includes("request") ? "join_request" : 
              n.message.toLowerCase().includes("accepted") ? "accepted" : "system",
        title: n.message.split(":")[0],
        time: n.createdAt
      })));
    } catch (e) { console.error(e); }
    setLoading(false);
  }, [user.email]);

  useEffect(() => { fetchNotifs(); }, [fetchNotifs]);

  const markRead    = async (id) => {
    try {
      await markNotificationRead(id);
      setNotifs(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
    } catch (e) { console.error(e); }
  };

  const markAllRead = async ()   => {
    try {
      await Promise.all(notifs.filter(n => !n.read).map(n => markNotificationRead(n.id)));
      setNotifs(prev => prev.map(n => ({ ...n, read: true })));
    } catch (e) { console.error(e); }
  };

  const clearAll    = async ()   => {
    try {
      await Promise.all(notifs.map(n => deleteNotification(n.id)));
      setNotifs([]);
    } catch (e) { console.error(e); }
  };

  const dismiss     = async (id) => {
    try {
      await deleteNotification(id);
      setNotifs(prev => prev.filter(n => n.id !== id));
    } catch (e) { console.error(e); }
  };

  const unread = notifs.filter(n => !n.read).length;
  const visible = filter === "all" ? notifs
    : filter === "unread" ? notifs.filter(n => !n.read)
    : notifs.filter(n => n.type === filter);

  const filterOptions = [
    { key: "all",          label: `All (${notifs.length})` },
    { key: "unread",       label: `Unread (${unread})` },
    { key: "join_request", label: `Requests (${notifs.filter(n => n.type === "join_request").length})` },
    { key: "accepted",     label: `Accepted (${notifs.filter(n => n.type === "accepted").length})` },
    { key: "team_full",    label: `Team Full (${notifs.filter(n => n.type === "team_full").length})` },
  ];

  return (
    <div className="page" style={{ padding:"2rem" }}>
      <div className="mesh-bg" />
      <div style={{ maxWidth:740, margin:"0 auto" }}>

        {/* Header */}
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", flexWrap:"wrap", gap:"1rem", marginBottom:"1.5rem" }}>
          <div>
            <h1 className="section-title">Notifications</h1>
            <p className="section-sub">
              {unread > 0 ? `${unread} unread notification${unread > 1 ? "s" : ""}` : "You're all caught up"}
            </p>
          </div>
          <div style={{ display:"flex", gap:".5rem", flexWrap:"wrap" }}>
            {unread > 0 && <button className="btn btn-secondary btn-sm" onClick={markAllRead}>Mark all read</button>}
            <button className="btn btn-secondary btn-sm" onClick={fetchNotifs}>Refresh</button>
            {notifs.length > 0 && <button className="btn btn-danger btn-sm" onClick={clearAll}>Clear all</button>}
          </div>
        </div>

        {/* Filters */}
        <div style={{ display:"flex", gap:".4rem", flexWrap:"wrap", marginBottom:"1.25rem" }}>
          {filterOptions.map(f => (
            <button key={f.key} onClick={() => setFilter(f.key)}
              style={{ padding:".35rem .85rem", borderRadius:"50px", border:"1px solid", borderColor: filter === f.key ? "var(--accent)" : "var(--border)", background: filter === f.key ? "var(--accent-dim)" : "var(--bg3)", color: filter === f.key ? "var(--accent)" : "var(--text2)", fontSize:".75rem", fontWeight:600, cursor:"pointer", fontFamily:"'Outfit',sans-serif", transition:"all .15s", whiteSpace:"nowrap" }}>
              {f.label}
            </button>
          ))}
        </div>

        {/* List */}
        {loading ? (
          <div className="empty-state">
            <div style={{ width: 40, height: 40, border: "3px solid var(--bg3)", borderTopColor: "var(--primary)", borderRadius: "50%", animation: "spin 1s linear infinite", margin: "0 auto 1rem" }} />
            <h3>Checking notifications...</h3>
          </div>
        ) : visible.length === 0 ? (
          <div className="empty-state">
            <svg style={{ opacity:.2, marginBottom:"1rem" }} width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>
            <h3>No notifications</h3>
            <p>Nothing here yet.</p>
          </div>
        ) : (
          <div style={{ display:"flex", flexDirection:"column", gap:".5rem" }}>
            {visible.map((n, i) => {
              const meta = TYPE_META[n.type] || TYPE_META.system;
              return (
                <div key={n.id} onClick={() => markRead(n.id)}
                  className="fade-up"
                  style={{ display:"flex", alignItems:"flex-start", gap:"1rem", padding:"1rem 1.1rem", borderRadius:"var(--radius)", border:"1px solid", borderColor: !n.read ? "rgba(45,212,191,.2)" : "var(--border)", background: !n.read ? "var(--bg3)" : "var(--bg2)", cursor:"pointer", transition:"transform .15s, border-color .15s", position:"relative", animationDelay:`${i*.04}s` }}
                  onMouseEnter={e => e.currentTarget.style.transform = "translateX(3px)"}
                  onMouseLeave={e => e.currentTarget.style.transform = "translateX(0)"}>

                  {/* Unread bar */}
                  {!n.read && <div style={{ position:"absolute", left:0, top:"20%", height:"60%", width:"3px", borderRadius:"0 3px 3px 0", background:"var(--accent)" }} />}

                  {/* Icon */}
                  <div style={{ width:38, height:38, borderRadius:"50%", background: meta.color + "18", display:"flex", alignItems:"center", justifyContent:"center", color: meta.color, flexShrink:0, border:`1px solid ${meta.color}28` }}>
                    <TypeIcon type={n.type} />
                  </div>

                  {/* Body */}
                  <div style={{ flex:1, minWidth:0 }}>
                    <div style={{ display:"flex", justifyContent:"space-between", gap:".5rem", flexWrap:"wrap", marginBottom:".15rem" }}>
                      <div style={{ fontWeight:700, fontSize:".88rem", color:"var(--text)" }}>{n.title}</div>
                      <div style={{ fontSize:".72rem", color:"var(--text3)", whiteSpace:"nowrap", flexShrink:0 }}>{timeAgo(n.time)}</div>
                    </div>
                    <p style={{ fontSize:".82rem", color:"var(--text2)", lineHeight:1.45, marginBottom: n.detail ? ".35rem" : 0 }}>{n.message}</p>
                    {n.detail && (
                      <div style={{ display:"inline-block", fontSize:".73rem", color:"var(--text2)", background:"var(--bg4)", borderRadius:"5px", padding:".15rem .55rem", border:"1px solid var(--border)" }}>
                        {n.detail}
                      </div>
                    )}
                    <div style={{ display:"flex", gap:".35rem", marginTop:".5rem" }} onClick={e => e.stopPropagation()}>
                      {!n.read && (
                        <button onClick={() => markRead(n.id)}
                          style={{ padding:".22rem .6rem", borderRadius:"5px", fontSize:".72rem", fontWeight:600, cursor:"pointer", border:"1px solid var(--border)", background:"var(--bg4)", color:"var(--text2)", fontFamily:"'Outfit',sans-serif" }}>
                          Mark read
                        </button>
                      )}
                      <button onClick={() => dismiss(n.id)}
                        style={{ padding:".22rem .6rem", borderRadius:"5px", fontSize:".72rem", fontWeight:600, cursor:"pointer", border:"1px solid var(--border)", background:"none", color:"var(--text3)", fontFamily:"'Outfit',sans-serif", transition:"all .15s" }}
                        onMouseEnter={e => { e.currentTarget.style.borderColor = "var(--danger)"; e.currentTarget.style.color = "var(--danger)"; }}
                        onMouseLeave={e => { e.currentTarget.style.borderColor = "var(--border)"; e.currentTarget.style.color = "var(--text3)"; }}>
                        Dismiss
                      </button>
                    </div>
                  </div>

                  {/* Unread dot */}
                  {!n.read && (
                    <div style={{ width:8, height:8, borderRadius:"50%", background: meta.color, flexShrink:0, marginTop:".35rem" }} />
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