import { useEffect, useState, useRef } from "react";

const BASE_URL = "https://collab-backend-production-a2b8.up.railway.app";

function detectLang(filename) {
  const ext = filename.split(".").pop().toLowerCase();
  const map = { js:"javascript", ts:"typescript", java:"java", py:"python", html:"html", css:"css", sql:"sql", json:"json", xml:"xml", sh:"bash" };
  return map[ext] || "other";
}

function fileIcon(name) {
  if (!name) return "📄";
  if (name.endsWith(".js")||name.endsWith(".ts")) return "📜";
  if (name.endsWith(".java")) return "☕";
  if (name.endsWith(".py")) return "🐍";
  if (name.endsWith(".html")) return "🌐";
  if (name.endsWith(".css")) return "🎨";
  if (name.endsWith(".sql")) return "🗄️";
  if (name.endsWith(".json")) return "📋";
  if (name.endsWith(".md")) return "📝";
  return "📄";
}

async function readFolderEntry(entry, path = "") {
  return new Promise((resolve) => {
    if (entry.isFile) {
      entry.file(file => resolve([{ file, path: path + file.name }]));
    } else if (entry.isDirectory) {
      const reader = entry.createReader();
      const allEntries = [];
      const readBatch = () => {
        reader.readEntries(async (entries) => {
          if (entries.length === 0) {
            const results = await Promise.all(allEntries.map(e => readFolderEntry(e, path + entry.name + "/")));
            resolve(results.flat());
          } else { allEntries.push(...entries); readBatch(); }
        });
      };
      readBatch();
    }
  });
}

function readFileText(file) {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = e => resolve(e.target.result);
    reader.onerror = () => resolve("");
    reader.readAsText(file);
  });
}

// ── Download helpers ──
function downloadText(filename, content) {
  const blob = new Blob([content || ""], { type: "text/plain" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
}

async function downloadFolderAsZip(folderName, files, folders, folderId) {
  // Build file list for this folder recursively
  const collectFiles = (fid, path) => {
    const myFiles = files.filter(f => f.folderId === fid).map(f => ({ path: path + f.fileName, content: f.content || "" }));
    const mySubFolders = folders.filter(f => f.parentFolderId === fid);
    const subFiles = mySubFolders.flatMap(sf => collectFiles(sf.id, path + sf.folderName + "/"));
    return [...myFiles, ...subFiles];
  };

  const allFiles = collectFiles(folderId, "");

  // Use JSZip if available, otherwise download as individual files
  try {
    const JSZip = (await import("https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js")).default;
    const zip = new JSZip();
    allFiles.forEach(f => zip.file(folderName + "/" + f.path, f.content));
    const blob = await zip.generateAsync({ type: "blob" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = folderName + ".zip"; a.click();
    URL.revokeObjectURL(url);
  } catch {
    // Fallback: download files individually
    allFiles.forEach(f => downloadText(f.path.split("/").pop(), f.content));
  }
}

export default function FilesTab({ project, user }) {
  const [folders, setFolders]               = useState([]);
  const [files, setFiles]                   = useState([]);
  const [selectedFolder, setSelectedFolder] = useState(null);
  const [expandedFolders, setExpandedFolders] = useState(new Set());
  const [selectedFile, setSelectedFile]     = useState(null);
  const [editing, setEditing]               = useState(false);
  const [editContent, setEditContent]       = useState("");
  const [saving, setSaving]                 = useState(false);
  const [saveError, setSaveError]           = useState("");
  const [uploading, setUploading]           = useState(false);
  const [uploadProgress, setUploadProgress] = useState("");
  const [isDragOver, setIsDragOver]         = useState(false);
  const [showAddMenu, setShowAddMenu]       = useState(false);
  const [showNewFolder, setShowNewFolder]   = useState(false);
  const [newFolderName, setNewFolderName]   = useState("");
  const [showNewFile, setShowNewFile]       = useState(false);
  const [newFileName, setNewFileName]       = useState("");
  const [newFileContent, setNewFileContent] = useState("");

  const addMenuRef     = useRef(null);
  const fileInputRef   = useRef(null);
  const folderInputRef = useRef(null);

  const isOwner = project.owner === user.email;

  const load = async () => {
    try {
      const [foldRes, fileRes] = await Promise.all([
        fetch(`${BASE_URL}/projects/${project.id}/folders`),
        fetch(`${BASE_URL}/projects/${project.id}/files`),
      ]);
      const [folds, fils] = await Promise.all([foldRes.json(), fileRes.json()]);
      setFolders(Array.isArray(folds) ? folds : []);
      setFiles(Array.isArray(fils) ? fils : []);
    } catch {}
  };

  useEffect(() => { load(); }, [project.id]);

  useEffect(() => {
    const handler = (e) => { if (addMenuRef.current && !addMenuRef.current.contains(e.target)) setShowAddMenu(false); };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const toggleFolder = (id) => {
    setExpandedFolders(prev => { const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n; });
    setSelectedFolder(id);
  };

  const filesInFolder = (fid) => files.filter(f => f.folderId === fid);
  const rootFiles     = files.filter(f => !f.folderId);
  const rootFolders   = folders.filter(f => !f.parentFolderId);
  const subFolders    = (pid) => folders.filter(f => f.parentFolderId === pid);

  const apiAddFolder = async (name, parentFolderId = null) => {
    const r = await fetch(`${BASE_URL}/projects/${project.id}/folders`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ folderName: name.trim(), createdBy: user.email, parentFolderId })
    });
    return r.ok ? await r.json() : null;
  };

  const apiAddFile = async (name, content, folderId = null) => {
    const r = await fetch(`${BASE_URL}/projects/${project.id}/files`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fileName: name, content, language: detectLang(name), uploadedBy: user.email, folderId })
    });
    return r.ok;
  };

  const handleCreateFolder = async () => {
    if (!newFolderName.trim()) return;
    setSaving(true);
    const f = await apiAddFolder(newFolderName, selectedFolder || null);
    if (f) { setNewFolderName(""); setShowNewFolder(false); if (selectedFolder) setExpandedFolders(p => { const n = new Set(p); n.add(selectedFolder); return n; }); load(); }
    else setSaveError("Failed to create folder.");
    setSaving(false);
  };

  const handleCreateFile = async () => {
    if (!newFileName.trim()) return;
    setSaving(true); setSaveError("");
    const ok = await apiAddFile(newFileName.trim(), newFileContent, selectedFolder || null);
    if (ok) { setNewFileName(""); setNewFileContent(""); setShowNewFile(false); load(); }
    else setSaveError("Failed to save file.");
    setSaving(false);
  };

  const handleFileInputChange = async (e) => {
    const picked = Array.from(e.target.files);
    if (!picked.length) return;
    setUploading(true);
    for (let i = 0; i < picked.length; i++) {
      setUploadProgress(`📄 Uploading ${i+1}/${picked.length}: ${picked[i].name}`);
      await apiAddFile(picked[i].name, await readFileText(picked[i]), selectedFolder || null);
    }
    setUploading(false); setUploadProgress(""); e.target.value = ""; load();
  };

  const handleFolderInputChange = async (e) => {
    const picked = Array.from(e.target.files);
    if (!picked.length) return;
    setUploading(true);
    const folderMap = {};
    for (let i = 0; i < picked.length; i++) {
      const parts = picked[i].webkitRelativePath.split("/");
      const fileName = parts[parts.length - 1];
      setUploadProgress(`📄 Uploading ${i+1}/${picked.length}: ${fileName}`);
      let parentId = selectedFolder || null;
      for (let j = 0; j < parts.length - 1; j++) {
        const key = parts.slice(0, j+1).join("/");
        if (!folderMap[key]) { const c = await apiAddFolder(parts[j], parentId); folderMap[key] = c ? c.id : null; }
        parentId = folderMap[key];
      }
      await apiAddFile(fileName, await readFileText(picked[i]), parentId);
    }
    setUploading(false); setUploadProgress(""); e.target.value = ""; load();
  };

  const handleDragOver  = (e) => { e.preventDefault(); e.stopPropagation(); setIsDragOver(true); };
  const handleDragLeave = (e) => { e.preventDefault(); setIsDragOver(false); };
  const handleDrop      = async (e) => {
    e.preventDefault(); e.stopPropagation(); setIsDragOver(false);
    const entries = Array.from(e.dataTransfer.items).map(i => i.webkitGetAsEntry()).filter(Boolean);
    if (!entries.length) return;
    setUploading(true);
    for (const entry of entries) {
      if (entry.isDirectory) {
        setUploadProgress(`📁 Reading: ${entry.name}…`);
        const created = await apiAddFolder(entry.name, selectedFolder || null);
        if (!created) continue;
        const allFiles = await readFolderEntry(entry, "");
        const fm = { "": created.id };
        const paths = [...new Set(allFiles.map(f => f.path.split("/").slice(0,-1).join("/")).filter(Boolean))].sort();
        for (const p of paths) {
          const parts = p.split("/"); const pp = parts.slice(0,-1).join("/");
          const sub = await apiAddFolder(parts[parts.length-1], fm[pp] ?? created.id);
          if (sub) fm[p] = sub.id;
        }
        let c = 0;
        for (const { file, path } of allFiles) {
          const parts = path.split("/"); c++;
          setUploadProgress(`📄 ${c}/${allFiles.length}: ${parts[parts.length-1]}`);
          await apiAddFile(parts[parts.length-1], await readFileText(file), fm[parts.slice(0,-1).join("/")] ?? created.id);
        }
      } else {
        entry.file(async file => { await apiAddFile(file.name, await readFileText(file), selectedFolder || null); load(); });
      }
    }
    setUploading(false); setUploadProgress(""); load();
  };

  const saveEdit = async () => {
    if (!selectedFile) return;
    setSaving(true); setSaveError("");
    const r = await fetch(`${BASE_URL}/projects/${project.id}/files/${selectedFile.id}`, {
      method: "PUT", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...selectedFile, content: editContent })
    });
    if (r.ok) { setEditing(false); setSelectedFile({ ...selectedFile, content: editContent }); load(); }
    else setSaveError("Failed to save.");
    setSaving(false);
  };

  const deleteFile = async (fileId) => {
    if (!confirm("Delete this file?")) return;
    await fetch(`${BASE_URL}/projects/${project.id}/files/${fileId}`, { method: "DELETE" });
    setSelectedFile(null); load();
  };

  const deleteFolder = async (folderId) => {
    if (!confirm("Delete this folder and all contents?")) return;
    await fetch(`${BASE_URL}/projects/${project.id}/folders/${folderId}`, { method: "DELETE" });
    if (selectedFolder === folderId) setSelectedFolder(null);
    setSelectedFile(null); load();
  };

  const renderFile = (f, depth = 0) => (
    <div key={f.id}
      style={{ padding: `0.38rem 0.85rem`, paddingLeft: `${0.85 + depth * 0.9}rem`, cursor: "pointer", background: selectedFile?.id === f.id ? "var(--bg2)" : "transparent", borderLeft: selectedFile?.id === f.id ? "3px solid #a78bfa" : "3px solid transparent", fontSize: "0.78rem", color: "var(--text)", display: "flex", alignItems: "center", gap: "0.35rem" }}
      onClick={() => { setSelectedFile(f); setEditing(false); setSaveError(""); }}>
      <span>{fileIcon(f.fileName)}</span>
      <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", flex: 1 }}>{f.fileName}</span>
      <button onClick={e => { e.stopPropagation(); downloadText(f.fileName, f.content); }}
        title="Download file"
        style={{ background: "none", border: "none", color: "var(--text-muted)", cursor: "pointer", fontSize: "0.7rem", opacity: 0.6, padding: 0, flexShrink: 0 }}>⬇</button>
    </div>
  );

  const renderFolder = (folder, depth = 0) => {
    const isExpanded  = expandedFolders.has(folder.id);
    const isSelected  = selectedFolder === folder.id;
    const children    = subFolders(folder.id);
    const folderFiles = filesInFolder(folder.id);

    return (
      <div key={folder.id}>
        <div onClick={() => toggleFolder(folder.id)}
          style={{ padding: `0.4rem 0.85rem`, paddingLeft: `${0.85 + depth * 0.9}rem`, cursor: "pointer", display: "flex", alignItems: "center", gap: "0.35rem", fontSize: "0.8rem", fontWeight: 600, color: "var(--text)", background: isSelected ? "rgba(124,92,252,0.12)" : "transparent", borderLeft: isSelected ? "3px solid #7c5cfc" : "3px solid transparent" }}>
          <span style={{ fontSize: "0.65rem", color: "var(--text-muted)", width: 10 }}>{isExpanded ? "▾" : "▸"}</span>
          <span>{isExpanded ? "📂" : "📁"}</span>
          <span style={{ flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{folder.folderName}</span>
          <button onClick={e => { e.stopPropagation(); downloadFolderAsZip(folder.folderName, files, folders, folder.id); }}
            title="Download folder"
            style={{ background: "none", border: "none", color: "var(--text-muted)", cursor: "pointer", fontSize: "0.7rem", opacity: 0.6, padding: 0, marginRight: "0.25rem" }}>⬇</button>
          {isOwner && (
            <button onClick={e => { e.stopPropagation(); deleteFolder(folder.id); }}
              style={{ background: "none", border: "none", color: "#f97066", cursor: "pointer", fontSize: "0.65rem", opacity: 0.7, padding: 0, flexShrink: 0 }}>🗑</button>
          )}
        </div>
        {isExpanded && (
          <div>
            {children.map(sub => renderFolder(sub, depth + 1))}
            {folderFiles.map(f => renderFile(f, depth + 1))}
            {children.length === 0 && folderFiles.length === 0 && (
              <div style={{ paddingLeft: `${0.85 + (depth+1) * 0.9}rem`, padding: "0.3rem 0.85rem", fontSize: "0.72rem", color: "var(--text-muted)", fontStyle: "italic" }}>Empty</div>
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <div style={{ display: "flex", gap: "1rem", height: 490 }}>
      <input ref={fileInputRef} type="file" multiple style={{ display: "none" }} onChange={handleFileInputChange} />
      <input ref={folderInputRef} type="file" webkitdirectory="true" multiple style={{ display: "none" }} onChange={handleFolderInputChange} />

      {/* Sidebar */}
      <div style={{ width: 215, flexShrink: 0, background: "var(--bg3)", borderRadius: "12px", border: "1px solid var(--border)", display: "flex", flexDirection: "column", overflow: "hidden" }}>
        <div style={{ padding: "0.6rem 0.85rem", borderBottom: "1px solid var(--border)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontWeight: 700, fontSize: "0.8rem" }}>📁 Explorer</span>
          <div style={{ position: "relative" }} ref={addMenuRef}>
            <button onClick={() => setShowAddMenu(v => !v)}
              style={{ background: "linear-gradient(135deg,#7c5cfc,#a78bfa)", border: "none", borderRadius: "6px", color: "#fff", fontWeight: 700, fontSize: "0.8rem", padding: "0.2rem 0.55rem", cursor: "pointer" }}>
              + Add
            </button>
            {showAddMenu && (
              <div style={{ position: "absolute", top: "calc(100% + 6px)", right: 0, background: "var(--bg2)", border: "1px solid var(--border)", borderRadius: "12px", boxShadow: "0 8px 32px rgba(0,0,0,0.3)", zIndex: 100, minWidth: 220, overflow: "hidden", animation: "dropIn 0.15s ease" }}>
                {[
                  { icon: "📁", label: "Create Folder", action: () => { setShowAddMenu(false); setShowNewFolder(true); setShowNewFile(false); } },
                  { icon: "📄", label: "Create File",   action: () => { setShowAddMenu(false); setShowNewFile(true); setShowNewFolder(false); } },
                  null, // divider
                  { icon: "💻", label: "Upload Files from Computer",  action: () => { setShowAddMenu(false); fileInputRef.current?.click(); } },
                  { icon: "📂", label: "Upload Folder from Computer", action: () => { setShowAddMenu(false); folderInputRef.current?.click(); } },
                ].map((item, i) => item === null ? (
                  <div key={i} style={{ height: 1, background: "var(--border)" }} />
                ) : (
                  <button key={item.label} onClick={item.action}
                    style={{ width: "100%", padding: "0.7rem 1rem", background: "none", border: "none", color: "var(--text)", fontSize: "0.85rem", cursor: "pointer", display: "flex", alignItems: "center", gap: "0.6rem", textAlign: "left" }}
                    onMouseOver={e => e.currentTarget.style.background = "var(--bg3)"}
                    onMouseOut={e => e.currentTarget.style.background = "none"}>
                    {item.icon} {item.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <div style={{ flex: 1, overflowY: "auto" }}>
          {rootFiles.map(f => renderFile(f, 0))}
          {rootFolders.map(folder => renderFolder(folder, 0))}
          {rootFiles.length === 0 && rootFolders.length === 0 && (
            <div style={{ padding: "1.25rem", color: "var(--text-muted)", fontSize: "0.75rem", textAlign: "center", lineHeight: 1.6 }}>
              Click + Add to get started{"\n"}or drag & drop a folder
            </div>
          )}
        </div>
      </div>

      {/* Main panel */}
      <div onDragOver={handleDragOver} onDragLeave={handleDragLeave} onDrop={handleDrop}
        style={{ flex: 1, display: "flex", flexDirection: "column", gap: "0.6rem", overflow: "hidden", position: "relative", borderRadius: "12px", border: isDragOver ? "2px dashed #7c5cfc" : "2px dashed transparent", transition: "border 0.15s", background: isDragOver ? "rgba(124,92,252,0.05)" : "transparent" }}>

        {isDragOver && (
          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", gap: "0.5rem", zIndex: 10, borderRadius: "12px", pointerEvents: "none" }}>
            <span style={{ fontSize: "3rem" }}>📁</span>
            <span style={{ fontWeight: 700, color: "#7c5cfc" }}>Drop to upload</span>
          </div>
        )}

        {uploading && (
          <div style={{ background: "rgba(124,92,252,0.15)", border: "1px solid rgba(124,92,252,0.3)", borderRadius: "10px", padding: "0.75rem 1rem", color: "#a78bfa", fontSize: "0.85rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <span style={{ animation: "spin 1s linear infinite", display: "inline-block" }}>⏳</span>
            {uploadProgress}
          </div>
        )}

        {saveError && (
          <div style={{ background: "rgba(249,112,102,0.15)", border: "1px solid rgba(249,112,102,0.3)", borderRadius: "8px", padding: "0.5rem 0.85rem", color: "#f97066", fontSize: "0.82rem" }}>{saveError}</div>
        )}

        {/* New folder */}
        {showNewFolder && (
          <div style={{ background: "var(--bg3)", border: "1px solid var(--border)", borderRadius: "12px", padding: "0.85rem" }}>
            <div style={{ fontWeight: 700, fontSize: "0.85rem", marginBottom: "0.6rem" }}>
              📁 New Folder {selectedFolder ? "(inside selected)" : "(root)"}
            </div>
            <div style={{ display: "flex", gap: "0.5rem" }}>
              <input value={newFolderName} onChange={e => setNewFolderName(e.target.value)}
                onKeyDown={e => e.key === "Enter" && handleCreateFolder()}
                placeholder="e.g. frontend, backend, src…" autoFocus
                style={{ flex: 1, background: "var(--bg2)", border: "1px solid var(--border)", borderRadius: "8px", padding: "0.5rem 0.75rem", color: "var(--text)", fontSize: "0.85rem", outline: "none" }} />
              <button onClick={handleCreateFolder} disabled={saving || !newFolderName.trim()}
                style={{ padding: "0.5rem 1rem", borderRadius: "8px", background: "linear-gradient(135deg,#7c5cfc,#a78bfa)", border: "none", color: "#fff", fontWeight: 700, cursor: "pointer", fontSize: "0.82rem" }}>{saving ? "…" : "Create"}</button>
              <button onClick={() => { setShowNewFolder(false); setNewFolderName(""); }}
                style={{ padding: "0.5rem 0.75rem", borderRadius: "8px", background: "var(--bg2)", border: "1px solid var(--border)", color: "var(--text-muted)", cursor: "pointer" }}>✕</button>
            </div>
          </div>
        )}

        {/* New file */}
        {showNewFile && (
          <div style={{ background: "var(--bg3)", border: "1px solid var(--border)", borderRadius: "12px", padding: "0.85rem" }}>
            <div style={{ fontWeight: 700, fontSize: "0.85rem", marginBottom: "0.6rem" }}>
              📄 New File {selectedFolder ? "(inside selected folder)" : "(root)"}
            </div>
            <div style={{ display: "flex", gap: "0.5rem", marginBottom: "0.5rem" }}>
              <input value={newFileName} onChange={e => setNewFileName(e.target.value)}
                placeholder="filename.js" autoFocus
                style={{ flex: 1, background: "var(--bg2)", border: "1px solid var(--border)", borderRadius: "8px", padding: "0.5rem 0.75rem", color: "var(--text)", fontSize: "0.85rem", outline: "none" }} />
              <select value={selectedFolder || ""} onChange={e => setSelectedFolder(e.target.value ? Number(e.target.value) : null)}
                style={{ background: "var(--bg2)", border: "1px solid var(--border)", borderRadius: "8px", padding: "0.5rem 0.7rem", color: "var(--text)", fontSize: "0.82rem", outline: "none" }}>
                <option value="">📄 Root</option>
                {folders.map(f => <option key={f.id} value={f.id}>📁 {f.folderName}</option>)}
              </select>
            </div>
            <textarea value={newFileContent} onChange={e => setNewFileContent(e.target.value)}
              placeholder="Paste your code here…" rows={5}
              style={{ width: "100%", background: "var(--bg2)", border: "1px solid var(--border)", borderRadius: "8px", padding: "0.5rem 0.7rem", color: "var(--text)", fontSize: "0.8rem", outline: "none", resize: "vertical", fontFamily: "monospace", boxSizing: "border-box" }} />
            <div style={{ display: "flex", gap: "0.5rem", marginTop: "0.5rem" }}>
              <button onClick={handleCreateFile} disabled={saving || !newFileName.trim()}
                style={{ padding: "0.4rem 0.9rem", borderRadius: "8px", background: "linear-gradient(135deg,#7c5cfc,#a78bfa)", border: "none", color: "#fff", fontWeight: 700, cursor: "pointer", fontSize: "0.82rem" }}>{saving ? "Saving…" : "💾 Save"}</button>
              <button onClick={() => { setShowNewFile(false); setNewFileName(""); setNewFileContent(""); setSaveError(""); }}
                style={{ padding: "0.4rem 0.7rem", borderRadius: "8px", background: "var(--bg2)", border: "1px solid var(--border)", color: "var(--text-muted)", cursor: "pointer" }}>Cancel</button>
            </div>
          </div>
        )}

        {/* File viewer */}
        {selectedFile && !showNewFile && !showNewFolder ? (
          <div style={{ flex: 1, background: "var(--bg3)", border: "1px solid var(--border)", borderRadius: "12px", overflow: "hidden", display: "flex", flexDirection: "column" }}>
            <div style={{ padding: "0.5rem 0.85rem", borderBottom: "1px solid var(--border)", display: "flex", justifyContent: "space-between", alignItems: "center", background: "var(--bg2)" }}>
              <span style={{ fontWeight: 700, fontSize: "0.85rem", fontFamily: "monospace" }}>{fileIcon(selectedFile.fileName)} {selectedFile.fileName}</span>
              <div style={{ display: "flex", gap: "0.35rem" }}>
                {!editing && (
                  <button onClick={() => { setEditing(true); setEditContent(selectedFile.content || ""); setSaveError(""); }}
                    style={{ padding: "0.2rem 0.55rem", borderRadius: "6px", background: "rgba(124,92,252,0.15)", border: "1px solid rgba(124,92,252,0.3)", color: "#7c5cfc", fontSize: "0.75rem", cursor: "pointer" }}>✏️ Edit</button>
                )}
                {editing && <>
                  <button onClick={saveEdit} disabled={saving}
                    style={{ padding: "0.2rem 0.55rem", borderRadius: "6px", background: "linear-gradient(135deg,#7c5cfc,#a78bfa)", border: "none", color: "#fff", fontSize: "0.75rem", cursor: "pointer" }}>{saving ? "Saving…" : "💾 Save"}</button>
                  <button onClick={() => { setEditing(false); setSaveError(""); }}
                    style={{ padding: "0.2rem 0.55rem", borderRadius: "6px", background: "var(--bg3)", border: "1px solid var(--border)", color: "var(--text-muted)", fontSize: "0.75rem", cursor: "pointer" }}>Cancel</button>
                </>}
                <button onClick={() => downloadText(selectedFile.fileName, selectedFile.content)}
                  title="Download file"
                  style={{ padding: "0.2rem 0.55rem", borderRadius: "6px", background: "rgba(6,214,160,0.15)", border: "1px solid rgba(6,214,160,0.3)", color: "#06d6a0", fontSize: "0.75rem", cursor: "pointer" }}>⬇ Download</button>
                <button onClick={() => deleteFile(selectedFile.id)}
                  style={{ padding: "0.2rem 0.55rem", borderRadius: "6px", background: "rgba(249,112,102,0.15)", border: "1px solid rgba(249,112,102,0.3)", color: "#f97066", fontSize: "0.75rem", cursor: "pointer" }}>🗑</button>
              </div>
            </div>
            <div style={{ flex: 1, overflow: "auto", padding: "0.85rem" }}>
              {editing ? (
                <textarea value={editContent} onChange={e => setEditContent(e.target.value)}
                  style={{ width: "100%", height: "100%", minHeight: 260, background: "transparent", border: "none", color: "var(--text)", fontSize: "0.82rem", fontFamily: "monospace", outline: "none", resize: "none", lineHeight: 1.6 }} />
              ) : (
                <pre style={{ margin: 0, color: "var(--text)", fontSize: "0.8rem", fontFamily: "monospace", whiteSpace: "pre-wrap", wordBreak: "break-word", lineHeight: 1.6 }}>{selectedFile.content || "// Empty file"}</pre>
              )}
            </div>
            <div style={{ padding: "0.3rem 0.85rem", borderTop: "1px solid var(--border)", fontSize: "0.68rem", color: "var(--text-muted)", display: "flex", gap: "1rem" }}>
              <span>👤 {selectedFile.uploadedBy}</span>
            </div>
          </div>
        ) : !showNewFile && !showNewFolder && !uploading && (
          <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", color: "var(--text-muted)", fontSize: "0.85rem", flexDirection: "column", gap: "0.75rem", border: "2px dashed var(--border)", borderRadius: "12px" }}>
            <span style={{ fontSize: "3rem" }}>📂</span>
            <span style={{ fontWeight: 600, color: "var(--text)" }}>Drop a folder here to upload</span>
            <span style={{ fontSize: "0.78rem" }}>or use the + Add button in the sidebar</span>
          </div>
        )}
      </div>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes dropIn { from { opacity: 0; transform: translateY(-6px); } to { opacity: 1; transform: translateY(0); } }
      `}</style>
    </div>
  );
}