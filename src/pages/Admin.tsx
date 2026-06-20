import { useState, useEffect, useRef, useCallback } from "react";
import { useLocation } from "wouter";
import {
  SUPABASE_URL, SUPABASE_KEY, IMGBB_API_KEY,
  PRODUCTS_TABLE, VISITORS_TABLE, CATEGORY_IMAGES_TABLE,
  type Product, type CategoryImage,
} from "@/lib/supabase";

/* ─── Constants ──────────────────────────────────── */
const ADMIN_PASSWORD = "Mungipa@2024";
const CATEGORIES = [
  "Fancy Salwar Suit", "Ready Made Kurti",
  "Nighty Collection", "Dupatta Collection", "Stole Collection",
];

/* ─── Supabase helper ────────────────────────────── */
const sb = async (path: string, opts: RequestInit = {}) => {
  const res = await fetch(`${SUPABASE_URL}${path}`, {
    ...opts,
    headers: {
      "apikey": SUPABASE_KEY,
      "Authorization": `Bearer ${SUPABASE_KEY}`,
      "Content-Type": "application/json",
      "Prefer": "return=representation",
      ...(opts.headers || {}),
    },
  });
  if (res.status === 204) return null;
  const data = await res.json();
  if (!res.ok) throw new Error(data?.message || data?.error || `HTTP ${res.status}`);
  return data;
};

/* ─── Image compression ──────────────────────────── */
const compressImage = (file: File): Promise<File> =>
  new Promise(resolve => {
    const canvas = document.createElement("canvas");
    const img = document.createElement("img");
    const reader = new FileReader();
    reader.onload = e => {
      img.onload = () => {
        let { width, height } = img;
        const maxSize = 800;
        if (width > maxSize) { height = Math.round((height * maxSize) / width); width = maxSize; }
        if (height > maxSize) { width = Math.round((width * maxSize) / height); height = maxSize; }
        canvas.width = width; canvas.height = height;
        canvas.getContext("2d")!.drawImage(img, 0, 0, width, height);
        canvas.toBlob(blob => {
          resolve(new File([blob!], file.name, { type: "image/jpeg" }));
        }, "image/jpeg", 0.85);
      };
      img.src = e.target?.result as string;
    };
    reader.readAsDataURL(file);
  });

/* ─── ImgBB upload ───────────────────────────────── */
const uploadToImgBB = (file: File, onProgress: (p: number) => void): Promise<string> =>
  new Promise((resolve, reject) => {
    const form = new FormData();
    form.append("image", file);
    const xhr = new XMLHttpRequest();
    xhr.upload.onprogress = e => {
      if (e.lengthComputable) onProgress(Math.round((e.loaded / e.total) * 90));
    };
    xhr.onload = () => {
      onProgress(100);
      try {
        const d = JSON.parse(xhr.responseText);
        d.data?.url ? resolve(d.data.url) : reject(new Error("Upload failed"));
      } catch { reject(new Error("Upload parse error")); }
    };
    xhr.onerror = () => reject(new Error("Network error"));
    xhr.open("POST", `https://api.imgbb.com/1/upload?key=${IMGBB_API_KEY}`);
    xhr.send(form);
  });

/* ─── Shared styles ──────────────────────────────── */
const S: Record<string, React.CSSProperties> = {
  h2:  { fontSize: 22, fontWeight: 700, color: "#1A1A1A", marginBottom: 20, fontFamily: "Cormorant Garamond, serif" },
  lbl: { display: "block", fontSize: 11, fontWeight: 600, color: "#555", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 5, marginTop: 14 },
  inp: { width: "100%", padding: "10px 12px", border: "1px solid #D0C9BE", outline: "none", fontSize: 14, color: "#1A1A1A", background: "#fff", boxSizing: "border-box" },
};

/* ─── Spinner ────────────────────────────────────── */
const Spinner = () => (
  <div style={{ display: "flex", justifyContent: "center", padding: 48 }}>
    <div style={{ width: 32, height: 32, border: "3px solid #E0D9CE", borderTopColor: "#2D3B2D", borderRadius: "50%", animation: "adm-spin 0.8s linear infinite" }} />
    <style>{`@keyframes adm-spin { to { transform: rotate(360deg); } }`}</style>
  </div>
);

const Msg = ({ type, text, onClose }: { type: "success" | "error"; text: string; onClose?: () => void }) => (
  <div onClick={onClose} style={{ padding: "10px 14px", marginBottom: 16, fontSize: 14, cursor: onClose ? "pointer" : "default", borderRadius: 3, background: type === "success" ? "#D1FAE5" : "#FEE2E2", color: type === "success" ? "#065F46" : "#991B1B" }}>
    {text} {onClose && <span style={{ float: "right", opacity: 0.5 }}>×</span>}
  </div>
);

/* ══════════════════════════════════════════════════
   DASHBOARD
══════════════════════════════════════════════════ */
function Dashboard() {
  const [d, setD] = useState({ total: 0, active: 0, inactive: 0, totalV: 0, todayV: 0, cats: {} as Record<string, number>, recent: [] as Product[] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [prods, visits] = await Promise.all([
          sb(`/rest/v1/${PRODUCTS_TABLE}?select=*`),
          sb(`/rest/v1/${VISITORS_TABLE}?select=*`),
        ]);
        const p: Product[] = Array.isArray(prods) ? prods : [];
        const v: { page: string; visited_at: string }[] = Array.isArray(visits) ? visits : [];
        const today = new Date().toISOString().slice(0, 10);
        const cats: Record<string, number> = {};
        CATEGORIES.forEach(c => { cats[c] = 0; });
        p.forEach(x => { if (x.category in cats) cats[x.category]++; });
        setD({
          total: p.length, active: p.filter(x => x.is_active).length, inactive: p.filter(x => !x.is_active).length,
          totalV: v.length, todayV: v.filter(x => x.visited_at?.startsWith(today)).length,
          cats, recent: [...p].sort((a, b) => (b.created_at || "").localeCompare(a.created_at || "")).slice(0, 5),
        });
      } catch { /* silent */ }
      setLoading(false);
    })();
  }, []);

  if (loading) return <Spinner />;

  const statCards = [
    { label: "Total Products",   value: d.total,   color: "#2D3B2D" },
    { label: "Active Products",  value: d.active,  color: "#4A7C59" },
    { label: "Inactive Products",value: d.inactive,color: "#8B7355" },
    { label: "Website Visitors", value: d.totalV,  color: "#1A1A1A" },
    { label: "Today's Visitors", value: d.todayV,  color: "#C4A882" },
  ];

  return (
    <div>
      <h2 style={S.h2}>Dashboard</h2>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(150px,1fr))", gap: 14, marginBottom: 24 }}>
        {statCards.map((c, i) => (
          <div key={`${c.label}-${i}`} style={{ background: c.color, color: "#fff", padding: "20px 16px", borderRadius: 4 }}>
            <div style={{ fontSize: 38, fontWeight: 700, fontFamily: "Cormorant Garamond,serif" }}>{c.value}</div>
            <div style={{ fontSize: 12, opacity: 0.85, marginTop: 4 }}>{c.label}</div>
          </div>
        ))}
        <div style={{ background: "#fff", border: "1px solid #E0D9CE", padding: "16px", borderRadius: 4 }}>
          <div style={{ fontSize: 12, fontWeight: 600, color: "#555", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 12 }}>By Category</div>
          {CATEGORIES.map((cat, i) => (
            <div key={`${cat}-${i}`} style={{ display: "flex", justifyContent: "space-between", fontSize: 13, color: "#444", marginBottom: 7 }}>
              <span style={{ fontSize: 12 }}>{cat}</span>
              <span style={{ fontWeight: 700, color: "#2D3B2D" }}>{d.cats[cat] ?? 0}</span>
            </div>
          ))}
        </div>
      </div>

      <h3 style={{ fontSize: 15, fontWeight: 600, color: "#1A1A1A", marginBottom: 12 }}>Recent Products</h3>
      <div style={{ background: "#fff", border: "1px solid #E0D9CE", borderRadius: 4, overflow: "hidden" }}>
        {d.recent.length === 0
          ? <div style={{ padding: 28, textAlign: "center", color: "#888", fontSize: 14 }}>No products yet</div>
          : d.recent.map((p, i) => (
            <div key={p.id || `recent-${i}`} style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 16px", borderBottom: i < d.recent.length - 1 ? "1px solid #E0D9CE" : "none" }}>
              <img src={p.image_url || "https://placehold.co/44x44/D4C9B5/2D3B2D?text=?"} alt={p.name}
                style={{ width: 44, height: 44, objectFit: "cover", borderRadius: 2, flexShrink: 0, border: "1px solid #E0D9CE" }} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 14, fontWeight: 600, color: "#1A1A1A", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{p.name}</div>
                <div style={{ fontSize: 12, color: "#888" }}>{p.category}</div>
              </div>
              <div style={{ fontSize: 12, color: "#aaa", flexShrink: 0 }}>{p.created_at?.slice(0, 10) || "—"}</div>
            </div>
          ))}
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════
   ADD PRODUCT
══════════════════════════════════════════════════ */
function AddProduct() {
  const blank = { name: "", category: CATEGORIES[0], description: "", image_url: "", is_active: true };
  const [form, setForm] = useState(blank);
  const [progress, setProgress] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const onChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm(p => ({ ...p, [e.target.name]: e.target.value }));

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; if (!file) return;
    setUploading(true); setProgress(0); setMsg(null);
    try {
      const compressed = await compressImage(file);
      const url = await uploadToImgBB(compressed, setProgress);
      setForm(p => ({ ...p, image_url: url }));
    } catch (err: unknown) {
      setMsg({ type: "error", text: err instanceof Error ? err.message : "Upload failed" });
    }
    setUploading(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) { setMsg({ type: "error", text: "Product name is required" }); return; }
    setSaving(true); setMsg(null);
    try {
      await sb(`/rest/v1/${PRODUCTS_TABLE}`, {
        method: "POST",
        body: JSON.stringify({ name: form.name, category: form.category, description: form.description, image_url: form.image_url, is_active: form.is_active }),
      });
      setMsg({ type: "success", text: "✓ Product added successfully!" });
      setForm(blank); setProgress(0);
      if (fileRef.current) fileRef.current.value = "";
    } catch (err: unknown) {
      setMsg({ type: "error", text: err instanceof Error ? err.message : "Failed to save product" });
    }
    setSaving(false);
  };

  return (
    <div>
      <h2 style={S.h2}>Add Product</h2>
      <form onSubmit={handleSubmit} style={{ maxWidth: 560, background: "#fff", border: "1px solid #E0D9CE", padding: 28, borderRadius: 4 }}>
        {msg && <Msg type={msg.type} text={msg.text} onClose={() => setMsg(null)} />}

        <label style={S.lbl}>Product Name *</label>
        <input name="name" value={form.name} onChange={onChange} required placeholder="e.g. Printed Anarkali Suit" style={S.inp} />

        <label style={S.lbl}>Category</label>
        <select name="category" value={form.category} onChange={onChange} style={S.inp}>
          {CATEGORIES.map(c => <option key={c}>{c}</option>)}
        </select>

        <label style={S.lbl}>Description</label>
        <textarea name="description" value={form.description} onChange={onChange} rows={3}
          placeholder="Optional description…" style={{ ...S.inp, resize: "vertical" }} />

        <label style={S.lbl}>Product Image</label>
        <input ref={fileRef} type="file" accept="image/*" onChange={handleFile} style={{ display: "none" }} />
        <button type="button" onClick={() => fileRef.current?.click()}
          style={{ border: "1px dashed #C0B9AE", background: "#FAFAF9", padding: "12px 16px", fontSize: 14, cursor: "pointer", color: "#666", marginBottom: 8, width: "100%", textAlign: "left" }}>
          {uploading ? `Uploading… ${progress}%` : form.image_url ? "✓ Image uploaded — click to change" : "📁 Click to select image"}
        </button>
        {uploading && (
          <div style={{ background: "#E0D9CE", height: 6, borderRadius: 3, marginBottom: 10, overflow: "hidden" }}>
            <div style={{ width: `${progress}%`, height: "100%", background: "#2D3B2D", transition: "width 0.3s" }} />
          </div>
        )}
        {form.image_url && !uploading && (
          <img src={form.image_url} alt="Preview" style={{ width: "100%", maxHeight: 200, objectFit: "cover", marginBottom: 12, border: "1px solid #E0D9CE" }} />
        )}

        <label style={S.lbl}>Status</label>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 24 }}>
          <div onClick={() => setForm(p => ({ ...p, is_active: !p.is_active }))}
            style={{ width: 44, height: 24, borderRadius: 12, background: form.is_active ? "#2D3B2D" : "#D1D5DB", cursor: "pointer", position: "relative", transition: "background 0.2s", flexShrink: 0 }}>
            <div style={{ position: "absolute", top: 3, left: form.is_active ? 23 : 3, width: 18, height: 18, borderRadius: "50%", background: "#fff", transition: "left 0.2s", boxShadow: "0 1px 3px rgba(0,0,0,0.2)" }} />
          </div>
          <span style={{ fontSize: 14, color: "#444" }}>{form.is_active ? "Active (visible on site)" : "Inactive (hidden)"}</span>
        </div>

        <button type="submit" disabled={saving || uploading}
          style={{ background: "#2D3B2D", color: "#fff", border: "none", padding: "13px", fontSize: 14, fontWeight: 600, cursor: saving ? "not-allowed" : "pointer", opacity: saving ? 0.7 : 1, width: "100%" }}>
          {saving ? "Saving…" : "Add Product"}
        </button>
      </form>
    </div>
  );
}

/* ══════════════════════════════════════════════════
   MANAGE PRODUCTS
══════════════════════════════════════════════════ */
function ManageProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState("All");
  const [confirm, setConfirm] = useState<Product | null>(null);
  const [msg, setMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);

  /* ─ Edit modal state ─ */
  const [editProduct, setEditProduct] = useState<Product | null>(null);
  const [editForm, setEditForm] = useState({ name: "", category: CATEGORIES[0], description: "", image_url: "", is_active: true });
  const [editUploading, setEditUploading] = useState(false);
  const [editProgress, setEditProgress] = useState(0);
  const [editSaving, setEditSaving] = useState(false);
  const [editMsg, setEditMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const editFileRef = useRef<HTMLInputElement>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(
        `${SUPABASE_URL}/rest/v1/${PRODUCTS_TABLE}?select=*&order=created_at.desc`,
        { headers: { "apikey": SUPABASE_KEY, "Authorization": `Bearer ${SUPABASE_KEY}` } }
      );
      const data = await res.json();
      setProducts(Array.isArray(data) ? data : []);
    } catch { setProducts([]); }
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const toggleActive = async (p: Product) => {
    try {
      await fetch(`${SUPABASE_URL}/rest/v1/${PRODUCTS_TABLE}?id=eq.${p.id}`, {
        method: "PATCH",
        headers: { "apikey": SUPABASE_KEY, "Authorization": `Bearer ${SUPABASE_KEY}`, "Content-Type": "application/json", "Prefer": "return=minimal" },
        body: JSON.stringify({ is_active: !p.is_active }),
      });
      setProducts(prev => prev.map(x => x.id === p.id ? { ...x, is_active: !p.is_active } : x));
    } catch { setMsg({ type: "error", text: "Failed to update status" }); }
  };

  const deleteProduct = async (p: Product) => {
    const productId = p.id;
    try {
      const res = await fetch(
        `${SUPABASE_URL}/rest/v1/products?id=eq.${productId}`,
        {
          method: "DELETE",
          headers: {
            "apikey": SUPABASE_KEY,
            "Authorization": `Bearer ${SUPABASE_KEY}`,
            "Content-Type": "application/json",
            "Prefer": "return=minimal"
          }
        }
      );
      if (res.status === 204 || res.status === 200 || res.ok) {
        setProducts(prev => prev.filter(x => x.id !== productId));
        setMsg({ type: "success", text: "Product deleted successfully" });
      } else {
        const errorText = await res.text();
        console.error("Delete Error:", res.status, errorText);
        setMsg({ type: "error", text: `Delete failed: ${res.status}` });
      }
    } catch (err) {
      console.error("Delete exception:", err);
      setMsg({ type: "error", text: "Network error during delete" });
    }
    setConfirm(null);
  };

  const openEdit = (p: Product) => {
    setEditProduct(p);
    setEditForm({ name: p.name, category: p.category, description: p.description || "", image_url: p.image_url || "", is_active: p.is_active });
    setEditMsg(null); setEditProgress(0);
  };

  const closeEdit = () => { setEditProduct(null); setEditMsg(null); };

  const handleEditFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; if (!file) return;
    setEditUploading(true); setEditProgress(0); setEditMsg(null);
    try {
      const compressed = await compressImage(file);
      const url = await uploadToImgBB(compressed, setEditProgress);
      setEditForm(p => ({ ...p, image_url: url }));
    } catch (err: unknown) {
      setEditMsg({ type: "error", text: err instanceof Error ? err.message : "Upload failed" });
    }
    setEditUploading(false);
    if (editFileRef.current) editFileRef.current.value = "";
  };

  const saveEdit = async () => {
    if (!editProduct) return;
    if (!editForm.name.trim()) { setEditMsg({ type: "error", text: "Product name is required" }); return; }
    setEditSaving(true); setEditMsg(null);
    const productId = editProduct.id;
    try {
      const res = await fetch(
        `${SUPABASE_URL}/rest/v1/products?id=eq.${productId}`,
        {
          method: "PATCH",
          headers: {
            "apikey": SUPABASE_KEY,
            "Authorization": `Bearer ${SUPABASE_KEY}`,
            "Content-Type": "application/json",
            "Prefer": "return=minimal"
          },
          body: JSON.stringify({
            name: editForm.name,
            category: editForm.category,
            description: editForm.description,
            image_url: editForm.image_url,
            is_active: editForm.is_active
          })
        }
      );
      if (res.status === 204 || res.status === 200 || res.ok) {
        setProducts(prev => prev.map(x => x.id === productId ? { ...x, ...editForm } : x));
        setEditMsg({ type: "success", text: "✓ Product updated successfully!" });
        setTimeout(() => closeEdit(), 1200);
      } else {
        const errorText = await res.text();
        console.error("Edit Error:", res.status, errorText);
        setEditMsg({ type: "error", text: `Update failed: ${res.status}` });
      }
    } catch (err) {
      console.error("Update exception:", err);
      setEditMsg({ type: "error", text: "Network error during update" });
    }
    setEditSaving(false);
  };

  const filtered = products
    .filter(p => catFilter === "All" || p.category === catFilter)
    .filter(p => p.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div>
      <h2 style={S.h2}>Manage Products</h2>
      {msg && <Msg type={msg.type} text={msg.text} onClose={() => setMsg(null)} />}

      <div style={{ display: "flex", gap: 10, marginBottom: 14, flexWrap: "wrap", alignItems: "center" }}>
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="🔍 Search by name…"
          style={{ ...S.inp, maxWidth: 220, marginBottom: 0 }} />
        <select value={catFilter} onChange={e => setCatFilter(e.target.value)}
          style={{ ...S.inp, maxWidth: 220, marginBottom: 0 }}>
          <option key="All">All</option>
          {CATEGORIES.map((c, idx) => <option key={`${c}-${idx}`}>{c}</option>)}
        </select>
        <button onClick={load} style={{ padding: "10px 16px", background: "#F5F0E8", border: "1px solid #E0D9CE", cursor: "pointer", fontSize: 13 }}>↻ Refresh</button>
      </div>

      <div style={{ fontSize: 13, color: "#666", marginBottom: 10 }}>
        Showing <strong>{filtered.length}</strong> product{filtered.length !== 1 ? "s" : ""}
      </div>

      {loading ? <Spinner /> : (
        <div style={{ background: "#fff", border: "1px solid #E0D9CE", borderRadius: 4, overflowX: "auto" }}>
          {filtered.length === 0
            ? <div style={{ padding: 40, textAlign: "center", color: "#888", fontSize: 14 }}>No products found</div>
            : (
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
                <thead>
                  <tr style={{ background: "#F5F0E8" }}>
                    {["#", "Image", "Name", "Category", "Status", "Date", "Actions"].map((h, idx) => (
                      <th key={`${h}-${idx}`} style={{ padding: "10px 12px", textAlign: "left", fontSize: 11, fontWeight: 600, color: "#555", textTransform: "uppercase", letterSpacing: "0.08em", whiteSpace: "nowrap" }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((p, i) => (
                    <tr key={p.id || `prod-${i}`} style={{ borderTop: "1px solid #E0D9CE" }}>
                      <td style={{ padding: "10px 12px", color: "#bbb" }}>{i + 1}</td>
                      <td style={{ padding: "10px 12px" }}>
                        <img src={p.image_url || "https://placehold.co/40x40/D4C9B5/2D3B2D?text=?"} alt={p.name}
                          style={{ width: 40, height: 40, objectFit: "cover", border: "1px solid #E0D9CE" }} />
                      </td>
                      <td style={{ padding: "10px 12px", fontWeight: 500, color: "#1A1A1A", maxWidth: 160, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{p.name}</td>
                      <td style={{ padding: "10px 12px", color: "#555", whiteSpace: "nowrap" }}>{p.category}</td>
                      <td style={{ padding: "10px 12px" }}>
                        <button onClick={() => toggleActive(p)}
                          style={{ padding: "4px 12px", borderRadius: 20, border: "none", cursor: "pointer", fontSize: 12, fontWeight: 500, background: p.is_active ? "#D1FAE5" : "#FEE2E2", color: p.is_active ? "#065F46" : "#991B1B", whiteSpace: "nowrap" }}>
                          {p.is_active ? "Active" : "Inactive"}
                        </button>
                      </td>
                      <td style={{ padding: "10px 12px", color: "#bbb", whiteSpace: "nowrap" }}>{p.created_at?.slice(0, 10) || "—"}</td>
                      <td style={{ padding: "10px 12px" }}>
                        <div style={{ display: "flex", gap: 6 }}>
                          <button onClick={() => openEdit(p)}
                            style={{ background: "#2D3B2D", border: "none", color: "#fff", padding: "6px 10px", cursor: "pointer", borderRadius: 3, fontSize: 12, whiteSpace: "nowrap" }}>
                            ✏ Edit
                          </button>
                          <button onClick={() => setConfirm(p)}
                            style={{ background: "#FEE2E2", border: "none", color: "#991B1B", padding: "6px 10px", cursor: "pointer", borderRadius: 3, fontSize: 12, whiteSpace: "nowrap" }}>
                            🗑 Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
        </div>
      )}

      {/* ── Delete confirmation ── */}
      {confirm && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.55)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 9999 }}>
          <div style={{ background: "#fff", padding: 28, borderRadius: 6, maxWidth: 380, width: "90%", boxShadow: "0 20px 60px rgba(0,0,0,0.3)" }}>
            <h3 style={{ fontSize: 16, fontWeight: 600, color: "#1A1A1A", marginBottom: 10 }}>Confirm Delete</h3>
            <p style={{ fontSize: 14, color: "#555", marginBottom: 22 }}>Are you sure you want to delete <strong>"{confirm.name}"</strong>? This cannot be undone.</p>
            <div style={{ display: "flex", gap: 10 }}>
              <button onClick={() => deleteProduct(confirm)}
                style={{ flex: 1, background: "#DC2626", color: "#fff", border: "none", padding: "11px", cursor: "pointer", fontWeight: 600, fontSize: 14 }}>Delete</button>
              <button onClick={() => setConfirm(null)}
                style={{ flex: 1, background: "#F3F4F6", border: "none", padding: "11px", cursor: "pointer", fontSize: 14 }}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* ── Edit modal ── */}
      {editProduct && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 9999, padding: 16 }}>
          <div style={{ background: "#fff", borderRadius: 6, width: "100%", maxWidth: 520, maxHeight: "90vh", overflowY: "auto", boxShadow: "0 24px 80px rgba(0,0,0,0.4)" }}>
            {/* Modal header */}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "18px 24px", borderBottom: "1px solid #E0D9CE" }}>
              <h3 style={{ fontSize: 18, fontWeight: 700, color: "#1A1A1A", fontFamily: "Cormorant Garamond,serif", margin: 0 }}>Edit Product</h3>
              <button onClick={closeEdit} style={{ background: "none", border: "none", fontSize: 20, cursor: "pointer", color: "#888", lineHeight: 1 }}>×</button>
            </div>

            {/* Modal body */}
            <div style={{ padding: "20px 24px 24px" }}>
              {editMsg && <Msg type={editMsg.type} text={editMsg.text} onClose={() => setEditMsg(null)} />}

              <label style={S.lbl}>Product Name *</label>
              <input value={editForm.name} onChange={e => setEditForm(p => ({ ...p, name: e.target.value }))}
                placeholder="Product name" style={S.inp} />

              <label style={S.lbl}>Category</label>
              <select value={editForm.category} onChange={e => setEditForm(p => ({ ...p, category: e.target.value }))} style={S.inp}>
                {CATEGORIES.map(c => <option key={c}>{c}</option>)}
              </select>

              <label style={S.lbl}>Description</label>
              <textarea value={editForm.description} onChange={e => setEditForm(p => ({ ...p, description: e.target.value }))}
                rows={3} placeholder="Optional description…" style={{ ...S.inp, resize: "vertical" }} />

              <label style={S.lbl}>Product Image</label>
              {editForm.image_url && (
                <img src={editForm.image_url} alt="Current"
                  style={{ width: "100%", maxHeight: 180, objectFit: "cover", marginBottom: 8, border: "1px solid #E0D9CE" }} />
              )}
              <input ref={editFileRef} type="file" accept="image/*" onChange={handleEditFile} style={{ display: "none" }} />
              <button type="button" onClick={() => editFileRef.current?.click()} disabled={editUploading}
                style={{ border: "1px dashed #C0B9AE", background: "#FAFAF9", padding: "10px 14px", fontSize: 13, cursor: "pointer", color: "#666", marginBottom: 8, width: "100%", textAlign: "left" }}>
                {editUploading ? `Uploading… ${editProgress}%` : "📁 Change image (click to select)"}
              </button>
              {editUploading && (
                <div style={{ background: "#E0D9CE", height: 5, borderRadius: 3, marginBottom: 10, overflow: "hidden" }}>
                  <div style={{ width: `${editProgress}%`, height: "100%", background: "#2D3B2D", transition: "width 0.3s" }} />
                </div>
              )}

              <label style={S.lbl}>Status</label>
              <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 22 }}>
                <div onClick={() => setEditForm(p => ({ ...p, is_active: !p.is_active }))}
                  style={{ width: 44, height: 24, borderRadius: 12, background: editForm.is_active ? "#2D3B2D" : "#D1D5DB", cursor: "pointer", position: "relative", transition: "background 0.2s", flexShrink: 0 }}>
                  <div style={{ position: "absolute", top: 3, left: editForm.is_active ? 23 : 3, width: 18, height: 18, borderRadius: "50%", background: "#fff", transition: "left 0.2s", boxShadow: "0 1px 3px rgba(0,0,0,0.2)" }} />
                </div>
                <span style={{ fontSize: 14, color: "#444" }}>{editForm.is_active ? "Active (visible on site)" : "Inactive (hidden)"}</span>
              </div>

              <div style={{ display: "flex", gap: 10 }}>
                <button onClick={saveEdit} disabled={editSaving || editUploading}
                  style={{ flex: 1, background: "#2D3B2D", color: "#fff", border: "none", padding: "12px", fontSize: 14, fontWeight: 600, cursor: editSaving ? "not-allowed" : "pointer", opacity: editSaving ? 0.7 : 1 }}>
                  {editSaving ? "Saving…" : "Save Changes"}
                </button>
                <button onClick={closeEdit}
                  style={{ flex: 1, background: "#F3F4F6", border: "none", padding: "12px", fontSize: 14, cursor: "pointer" }}>
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ══════════════════════════════════════════════════
   CATEGORY IMAGES
══════════════════════════════════════════════════ */
function CategoryImages() {
  const [images, setImages] = useState<Record<string, string>>({});
  const [uploading, setUploading] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const [msgs, setMsgs] = useState<Record<string, { type: "success" | "error"; text: string }>>({});
  const fileRefs = useRef<Record<string, HTMLInputElement | null>>({});

  useEffect(() => {
    (async () => {
      try {
        const data: CategoryImage[] = await sb(`/rest/v1/${CATEGORY_IMAGES_TABLE}?select=*`);
        const map: Record<string, string> = {};
        (Array.isArray(data) ? data : []).forEach(x => { map[x.category_name] = x.image_url; });
        setImages(map);
        // Seed missing rows
        const missing = CATEGORIES.filter(c => !map[c]);
        if (missing.length) {
          await Promise.all(missing.map(c =>
            sb(`/rest/v1/${CATEGORY_IMAGES_TABLE}`, {
              method: "POST",
              body: JSON.stringify({ category_name: c, image_url: "" }),
            }).catch(() => {})
          ));
        }
      } catch { /* table might not exist yet */ }
    })();
  }, []);

  const handleFile = async (cat: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; if (!file) return;
    setUploading(cat); setProgress(0);
    setMsgs(p => ({ ...p, [cat]: { type: "success", text: "Uploading…" } }));
    try {
      const url = await uploadToImgBB(file, setProgress);
      // Try PATCH first, then POST if no rows exist
      const patch = await fetch(`${SUPABASE_URL}/rest/v1/${CATEGORY_IMAGES_TABLE}?category_name=eq.${encodeURIComponent(cat)}`, {
        method: "PATCH",
        headers: { "apikey": SUPABASE_KEY, "Authorization": `Bearer ${SUPABASE_KEY}`, "Content-Type": "application/json", "Prefer": "return=minimal" },
        body: JSON.stringify({ image_url: url, updated_at: new Date().toISOString() }),
      });
      if (!patch.ok) {
        await sb(`/rest/v1/${CATEGORY_IMAGES_TABLE}`, {
          method: "POST",
          body: JSON.stringify({ category_name: cat, image_url: url }),
        });
      }
      setImages(p => ({ ...p, [cat]: url }));
      setMsgs(p => ({ ...p, [cat]: { type: "success", text: "✓ Image updated!" } }));
    } catch (err: unknown) {
      setMsgs(p => ({ ...p, [cat]: { type: "error", text: err instanceof Error ? err.message : "Failed" } }));
    }
    setUploading(null);
    if (fileRefs.current[cat]) fileRefs.current[cat]!.value = "";
  };

  return (
    <div>
      <h2 style={S.h2}>Category Images</h2>
      <p style={{ fontSize: 14, color: "#666", marginBottom: 24 }}>
        Update the cover image shown on each collection card on the homepage. Changes appear instantly after upload.
      </p>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(200px,1fr))", gap: 16 }}>
        {CATEGORIES.map(cat => (
          <div key={cat} style={{ background: "#fff", border: "1px solid #E0D9CE", borderRadius: 4, overflow: "hidden" }}>
            <div style={{ height: 148, background: "#D4C9B5", position: "relative" }}>
              <img
                src={images[cat] || `https://placehold.co/200x148/D4C9B5/2D3B2D?text=${encodeURIComponent(cat.split(" ")[0])}`}
                alt={cat} style={{ width: "100%", height: "100%", objectFit: "cover" }}
                onError={e => { (e.target as HTMLImageElement).src = `https://placehold.co/200x148/D4C9B5/2D3B2D?text=${encodeURIComponent(cat.split(" ")[0])}`; }}
              />
              {uploading === cat && (
                <div style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.65)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 8 }}>
                  <div style={{ color: "#fff", fontSize: 16, fontWeight: 600 }}>{progress}%</div>
                  <div style={{ width: "72%", height: 5, background: "rgba(255,255,255,0.25)", borderRadius: 3 }}>
                    <div style={{ width: `${progress}%`, height: "100%", background: "#C4A882", transition: "width 0.2s" }} />
                  </div>
                </div>
              )}
            </div>
            <div style={{ padding: 14 }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: "#1A1A1A", marginBottom: 8 }}>{cat}</div>
              {msgs[cat] && (
                <div style={{ fontSize: 12, marginBottom: 8, color: msgs[cat].type === "success" ? "#065F46" : "#991B1B" }}>{msgs[cat].text}</div>
              )}
              <input ref={el => { fileRefs.current[cat] = el; }} type="file" accept="image/*"
                onChange={e => handleFile(cat, e)} style={{ display: "none" }} />
              <button onClick={() => fileRefs.current[cat]?.click()} disabled={uploading !== null}
                style={{ background: "#2D3B2D", color: "#fff", border: "none", padding: "8px 14px", fontSize: 12, cursor: uploading !== null ? "not-allowed" : "pointer", width: "100%", opacity: uploading !== null ? 0.6 : 1 }}>
                {uploading === cat ? "Uploading…" : "Change Image"}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════
   VISITOR STATS
══════════════════════════════════════════════════ */
function VisitorStats() {
  const [visitors, setVisitors] = useState<{ page: string; visited_at: string }[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const data = await sb(`/rest/v1/${VISITORS_TABLE}?select=*&order=visited_at.desc`);
        setVisitors(Array.isArray(data) ? data : []);
      } catch { setVisitors([]); }
      setLoading(false);
    })();
  }, []);

  if (loading) return <Spinner />;

  const today = new Date();
  const ds = (d: Date) => d.toISOString().slice(0, 10);
  const weekStart = new Date(today); weekStart.setDate(today.getDate() - 6);
  const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);

  const summaries = [
    { label: "All Time",    value: visitors.length, color: "#1A1A1A" },
    { label: "Today",       value: visitors.filter(v => v.visited_at?.startsWith(ds(today))).length, color: "#2D3B2D" },
    { label: "This Week",   value: visitors.filter(v => v.visited_at >= weekStart.toISOString()).length, color: "#4A7C59" },
    { label: "This Month",  value: visitors.filter(v => v.visited_at >= monthStart.toISOString()).length, color: "#8B7355" },
  ];

  const last7 = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(today); d.setDate(today.getDate() - (6 - i));
    const date = ds(d);
    return { label: d.toLocaleDateString("en", { weekday: "short" }), date, count: visitors.filter(v => v.visited_at?.startsWith(date)).length };
  });
  const maxV = Math.max(...last7.map(d => d.count), 1);
  const barH = 110;

  return (
    <div>
      <h2 style={S.h2}>Visitor Statistics</h2>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(140px,1fr))", gap: 14, marginBottom: 28 }}>
        {summaries.map(c => (
          <div key={c.label} style={{ background: c.color, color: "#fff", padding: "18px 16px", borderRadius: 4 }}>
            <div style={{ fontSize: 36, fontWeight: 700, fontFamily: "Cormorant Garamond,serif" }}>{c.value}</div>
            <div style={{ fontSize: 12, opacity: 0.8, marginTop: 4 }}>{c.label}</div>
          </div>
        ))}
      </div>

      <h3 style={{ fontSize: 15, fontWeight: 600, color: "#1A1A1A", marginBottom: 14 }}>Last 7 Days</h3>
      <div style={{ background: "#fff", border: "1px solid #E0D9CE", borderRadius: 4, padding: "20px 20px 12px", marginBottom: 28 }}>
        <div style={{ display: "flex", alignItems: "flex-end", gap: 8, height: barH + 36 }}>
          {last7.map(d => (
            <div key={d.date} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
              <div style={{ fontSize: 11, color: "#888", minHeight: 16 }}>{d.count || ""}</div>
              <div style={{ width: "100%", background: "#2D3B2D", borderRadius: "2px 2px 0 0", height: `${Math.max(Math.round((d.count / maxV) * barH), d.count ? 4 : 0)}px`, transition: "height 0.5s" }} />
              <div style={{ fontSize: 11, color: "#999", marginTop: 4 }}>{d.label}</div>
            </div>
          ))}
        </div>
      </div>

      <h3 style={{ fontSize: 15, fontWeight: 600, color: "#1A1A1A", marginBottom: 14 }}>Recent Visits</h3>
      <div style={{ background: "#fff", border: "1px solid #E0D9CE", borderRadius: 4, overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
          <thead>
            <tr style={{ background: "#F5F0E8" }}>
              {["#", "Page", "Date", "Time"].map(h => (
                <th key={h} style={{ padding: "10px 14px", textAlign: "left", fontSize: 11, fontWeight: 600, color: "#555", textTransform: "uppercase", letterSpacing: "0.08em" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {visitors.length === 0 && (
              <tr><td colSpan={4} style={{ padding: 36, textAlign: "center", color: "#bbb" }}>No visits recorded yet</td></tr>
            )}
            {visitors.slice(0, 20).map((v, i) => {
              const dt = v.visited_at ? new Date(v.visited_at) : null;
              return (
                <tr key={i} style={{ borderTop: "1px solid #E0D9CE" }}>
                  <td style={{ padding: "9px 14px", color: "#ccc" }}>{i + 1}</td>
                  <td style={{ padding: "9px 14px", color: "#1A1A1A", fontWeight: 500 }}>{v.page}</td>
                  <td style={{ padding: "9px 14px", color: "#666" }}>{dt ? dt.toLocaleDateString() : "—"}</td>
                  <td style={{ padding: "9px 14px", color: "#999" }}>{dt ? dt.toLocaleTimeString() : "—"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════
   MAIN ADMIN
══════════════════════════════════════════════════ */
const MENU = [
  { id: "dashboard",       icon: "⊞", label: "Dashboard" },
  { id: "add-product",     icon: "+", label: "Add Product" },
  { id: "manage",          icon: "☰", label: "Manage Products" },
  { id: "category-images", icon: "🖼", label: "Category Images" },
  { id: "visitor-stats",   icon: "📊", label: "Visitor Stats" },
];

export default function Admin() {
  const [, navigate] = useLocation();
  const [isLoggedIn, setIsLoggedIn] = useState(() => sessionStorage.getItem("adminLoggedIn") === "true");
  const [activeMenu, setActiveMenu] = useState("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (!isLoggedIn) {
      navigate("/contact");
    }
  }, [isLoggedIn, navigate]);

  const logout = () => {
    sessionStorage.removeItem("adminLoggedIn");
    sessionStorage.removeItem("admin_auth");
    setIsLoggedIn(false);
    navigate("/contact");
  };

  /* ── Only render dashboard if logged in ── */
  if (!isLoggedIn) {
    return null;
  }

  /* ── Main dashboard ── */
  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#F5F0E8", fontFamily: "Inter,sans-serif" }}>

      {/* Sidebar backdrop (mobile) */}
      {sidebarOpen && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", zIndex: 98 }}
          onClick={() => setSidebarOpen(false)} />
      )}

      {/* Sidebar */}
      <div style={{
        width: 220, background: "#1A1A1A", color: "#fff", position: "fixed",
        top: 0, left: 0, height: "100vh", zIndex: 99, overflowY: "auto",
        transition: "transform 0.25s",
        transform: sidebarOpen ? "translateX(0)" : undefined,
      }}
        className="admin-sidebar">
        <div style={{ padding: "20px 20px 16px", borderBottom: "1px solid #2a2a2a" }}>
          <div style={{ fontFamily: "Cormorant Garamond,serif", fontSize: 18, fontWeight: 700 }}>Mungipa Textile</div>
          <div style={{ fontSize: 10, color: "#666", marginTop: 3, letterSpacing: "0.12em", textTransform: "uppercase" }}>Admin Panel</div>
        </div>
        <nav style={{ padding: "10px 0" }}>
          {MENU.map(item => (
            <button key={item.id} onClick={() => { setActiveMenu(item.id); setSidebarOpen(false); }}
              style={{
                width: "100%", display: "flex", alignItems: "center", gap: 12,
                padding: "12px 20px", border: "none", cursor: "pointer", fontSize: 14, textAlign: "left",
                background: activeMenu === item.id ? "#2D3B2D" : "transparent",
                color: activeMenu === item.id ? "#fff" : "#AAAAAA",
                borderLeft: activeMenu === item.id ? "3px solid #C4A882" : "3px solid transparent",
                transition: "all 0.15s",
              }}>
              <span style={{ fontSize: 15, flexShrink: 0 }}>{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>
        <div style={{ padding: "16px 20px", borderTop: "1px solid #2a2a2a", position: "absolute", bottom: 0, left: 0, right: 0, background: "#1A1A1A" }}>
          <button onClick={() => navigate("/")}
            style={{ width: "100%", background: "transparent", border: "1px solid #333", color: "#666", padding: "8px", cursor: "pointer", fontSize: 12, marginBottom: 8 }}>
            ← Back to Website
          </button>
          <button onClick={logout}
            style={{ width: "100%", background: "#7F1D1D", border: "none", color: "#fff", padding: "9px", cursor: "pointer", fontSize: 13, fontWeight: 500 }}>
            Logout
          </button>
        </div>
      </div>

      {/* Content area */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", minHeight: "100vh" }}
        className="admin-content">
        {/* Top bar */}
        <div style={{ background: "#fff", borderBottom: "1px solid #E0D9CE", padding: "14px 20px", display: "flex", alignItems: "center", justifyContent: "space-between", position: "sticky", top: 0, zIndex: 50 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <button onClick={() => setSidebarOpen(!sidebarOpen)}
              style={{ background: "none", border: "none", cursor: "pointer", fontSize: 20, color: "#1A1A1A", padding: 0, lineHeight: 1 }}>
              ☰
            </button>
            <span style={{ fontWeight: 600, fontSize: 15, color: "#1A1A1A" }}>
              {MENU.find(m => m.id === activeMenu)?.label}
            </span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <span style={{ fontSize: 13, color: "#888" }}>Mungipa Textile Admin</span>
            <button onClick={logout}
              style={{ background: "#1A1A1A", color: "#fff", border: "none", padding: "7px 14px", fontSize: 12, cursor: "pointer" }}>
              Logout
            </button>
          </div>
        </div>

        {/* Page content */}
        <div style={{ padding: 24, flex: 1 }}>
          {activeMenu === "dashboard"       && <Dashboard />}
          {activeMenu === "add-product"     && <AddProduct />}
          {activeMenu === "manage"          && <ManageProducts />}
          {activeMenu === "category-images" && <CategoryImages />}
          {activeMenu === "visitor-stats"   && <VisitorStats />}
        </div>
      </div>

      <style>{`
        .admin-sidebar { transform: translateX(-100%); }
        @media (min-width: 769px) { .admin-sidebar { transform: translateX(0) !important; } .admin-content { margin-left: 220px; } }
      `}</style>
    </div>
  );
}
