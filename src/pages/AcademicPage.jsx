import { useState, useEffect, useCallback } from "react";
import toast from "react-hot-toast";
import { departmentsAPI, branchesAPI, semestersAPI, sectionsAPI } from "../api/services";
import { LoadingCenter, EmptyState, ConfirmModal, FormModal } from "../components/common";

export default function AcademicPage() {
  const [tab, setTab] = useState("departments");

  return (
    <div>
      <div className="section-header">
        <div className="section-title">Academic Structure</div>
      </div>
      <div className="tab-row">
        {["departments", "branches", "semesters", "sections"].map((t) => (
          <button key={t} className={`tab-btn${tab === t ? " active" : ""}`} onClick={() => setTab(t)}>
            {t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>
      {tab === "departments" && <DepartmentsTab />}
      {tab === "branches" && <BranchesTab />}
      {tab === "semesters" && <SemestersTab />}
      {tab === "sections" && <SectionsTab />}
    </div>
  );
}

// ─── Departments Tab ──────────────────────────────────────────────────────────
function DepartmentsTab() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [saving, setSaving] = useState(false);
  const [delTarget, setDelTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [form, setForm] = useState({ name: "", code: "", description: "" });

  const fetch = useCallback(async () => {
    setLoading(true);
    try { setData((await departmentsAPI.getAll()).data?.data || []); }
    catch { toast.error("Failed to load departments"); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { fetch(); }, [fetch]);

  const handleAdd = async () => {
    if (!form.name) { toast.error("Name is required"); return; }
    setSaving(true);
    try {
      await departmentsAPI.create(form);
      toast.success("Department added");
      setShowAdd(false); setForm({ name: "", code: "", description: "" }); fetch();
    } catch (err) { toast.error(err.response?.data?.message || "Failed"); }
    finally { setSaving(false); }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await departmentsAPI.remove(delTarget._id);
      toast.success("Department deleted"); setDelTarget(null); fetch();
    } catch { toast.error("Failed to delete"); }
    finally { setDeleting(false); }
  };

  return (
    <>
      <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 14 }}>
        <button className="btn btn-primary" onClick={() => setShowAdd(true)}>+ Add Department</button>
      </div>
      {loading ? <LoadingCenter /> : data.length === 0 ? <EmptyState text="No departments yet." /> : (
        <div>
          {data.map((d) => (
            <div className="tree-node" key={d._id}>
              <div className="tree-header">
                <span className="tree-title">
                  <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" /></svg>
                  {d.name} {d.code && <code style={{ fontSize: 11 }}>{d.code}</code>}
                </span>
                <div style={{ display: "flex", gap: 6 }}>
                  <button className="btn-ghost btn-ghost-danger" onClick={() => setDelTarget(d)}>Delete</button>
                </div>
              </div>
              {d.description && (
                <div style={{ padding: "8px 14px", fontSize: 12.5, color: "var(--gray)", borderTop: "1px solid var(--border)" }}>{d.description}</div>
              )}
            </div>
          ))}
        </div>
      )}
      {showAdd && (
        <FormModal title="Add Department" onClose={() => setShowAdd(false)} onSubmit={handleAdd} loading={saving} submitLabel="Add">
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Name *</label>
              <input className="form-input" placeholder="e.g. Computer Science & Engineering" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Code</label>
              <input className="form-input" placeholder="e.g. CSE" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} />
            </div>
            <div className="form-group full">
              <label className="form-label">Description</label>
              <input className="form-input" placeholder="Optional description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </div>
          </div>
        </FormModal>
      )}
      {delTarget && <ConfirmModal title="Delete Department" message={`Delete "${delTarget.name}"? This may affect branches under it.`} onConfirm={handleDelete} onCancel={() => setDelTarget(null)} loading={deleting} confirmLabel="Delete" />}
    </>
  );
}

// ─── Branches Tab ─────────────────────────────────────────────────────────────
function BranchesTab() {
  const [data, setData] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [saving, setSaving] = useState(false);
  const [delTarget, setDelTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [form, setForm] = useState({ name: "", code: "", department: "" });

  const fetch = useCallback(async () => {
    setLoading(true);
    try {
      const [b, d] = await Promise.all([branchesAPI.getAll(), departmentsAPI.getAll()]);
      setData(b.data?.data || []); setDepartments(d.data?.data || []);
    } catch { toast.error("Failed to load"); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { fetch(); }, [fetch]);

  const handleAdd = async () => {
    if (!form.name || !form.department) { toast.error("Name and department are required"); return; }
    setSaving(true);
    try {
      await branchesAPI.create(form);
      toast.success("Branch added"); setShowAdd(false); setForm({ name: "", code: "", department: "" }); fetch();
    } catch (err) { toast.error(err.response?.data?.message || "Failed"); }
    finally { setSaving(false); }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await branchesAPI.remove(delTarget._id);
      toast.success("Branch deleted"); setDelTarget(null); fetch();
    } catch { toast.error("Failed to delete"); }
    finally { setDeleting(false); }
  };

  return (
    <>
      <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 14 }}>
        <button className="btn btn-primary" onClick={() => setShowAdd(true)}>+ Add Branch</button>
      </div>
      <div className="card">
        {loading ? <LoadingCenter /> : data.length === 0 ? <EmptyState text="No branches yet." /> : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>Branch</th><th>Code</th><th>Department</th><th>Actions</th></tr></thead>
              <tbody>
                {data.map((b) => (
                  <tr key={b._id}>
                    <td className="td-name">{b.name}</td>
                    <td><code>{b.code || "—"}</code></td>
                    <td>{b.department?.name || "—"}</td>
                    <td><button className="btn-ghost btn-ghost-danger" onClick={() => setDelTarget(b)}>Delete</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      {showAdd && (
        <FormModal title="Add Branch" onClose={() => setShowAdd(false)} onSubmit={handleAdd} loading={saving} submitLabel="Add">
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Name *</label>
              <input className="form-input" placeholder="e.g. Computer Science Engineering" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Code</label>
              <input className="form-input" placeholder="e.g. CSE" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} />
            </div>
            <div className="form-group full">
              <label className="form-label">Department *</label>
              <select className="form-select" value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })}>
                <option value="">Select department</option>
                {departments.map((d) => <option key={d._id} value={d._id}>{d.name}</option>)}
              </select>
            </div>
          </div>
        </FormModal>
      )}
      {delTarget && <ConfirmModal title="Delete Branch" message={`Delete "${delTarget.name}"?`} onConfirm={handleDelete} onCancel={() => setDelTarget(null)} loading={deleting} confirmLabel="Delete" />}
    </>
  );
}

// ─── Semesters Tab ────────────────────────────────────────────────────────────
function SemestersTab() {
  const [data, setData] = useState([]);
  const [branches, setBranches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [saving, setSaving] = useState(false);
  const [delTarget, setDelTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [form, setForm] = useState({ number: "", branch: "" });

  const fetch = useCallback(async () => {
    setLoading(true);
    try {
      const [s, b] = await Promise.all([semestersAPI.getAll(), branchesAPI.getAll()]);
      setData(s.data?.data || []); setBranches(b.data?.data || []);
    } catch { toast.error("Failed to load"); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { fetch(); }, [fetch]);

  const handleAdd = async () => {
    if (!form.number || !form.branch) { toast.error("Semester number and branch are required"); return; }
    setSaving(true);
    try {
      await semestersAPI.create(form);
      toast.success("Semester added"); setShowAdd(false); setForm({ number: "", branch: "" }); fetch();
    } catch (err) { toast.error(err.response?.data?.message || "Failed"); }
    finally { setSaving(false); }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await semestersAPI.remove(delTarget._id);
      toast.success("Semester deleted"); setDelTarget(null); fetch();
    } catch { toast.error("Failed"); }
    finally { setDeleting(false); }
  };

  return (
    <>
      <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 14 }}>
        <button className="btn btn-primary" onClick={() => setShowAdd(true)}>+ Add Semester</button>
      </div>
      <div className="card">
        {loading ? <LoadingCenter /> : data.length === 0 ? <EmptyState text="No semesters yet." /> : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>Semester</th><th>Branch</th><th>Actions</th></tr></thead>
              <tbody>
                {data.map((s) => (
                  <tr key={s._id}>
                    <td className="td-name">Semester {s.number}</td>
                    <td>{s.branch?.name || "—"}</td>
                    <td><button className="btn-ghost btn-ghost-danger" onClick={() => setDelTarget(s)}>Delete</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      {showAdd && (
        <FormModal title="Add Semester" onClose={() => setShowAdd(false)} onSubmit={handleAdd} loading={saving} submitLabel="Add">
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Semester Number *</label>
              <input className="form-input" type="number" min="1" max="8" placeholder="e.g. 4" value={form.number} onChange={(e) => setForm({ ...form, number: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Branch *</label>
              <select className="form-select" value={form.branch} onChange={(e) => setForm({ ...form, branch: e.target.value })}>
                <option value="">Select branch</option>
                {branches.map((b) => <option key={b._id} value={b._id}>{b.name}</option>)}
              </select>
            </div>
          </div>
        </FormModal>
      )}
      {delTarget && <ConfirmModal title="Delete Semester" message={`Delete Semester ${delTarget.number}?`} onConfirm={handleDelete} onCancel={() => setDelTarget(null)} loading={deleting} confirmLabel="Delete" />}
    </>
  );
}

// ─── Sections Tab ─────────────────────────────────────────────────────────────
function SectionsTab() {
  const [data, setData] = useState([]);
  const [semesters, setSemesters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [saving, setSaving] = useState(false);
  const [delTarget, setDelTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [form, setForm] = useState({ name: "", semester: "" });

  const fetch = useCallback(async () => {
    setLoading(true);
    try {
      const [s, sem] = await Promise.all([sectionsAPI.getAll(), semestersAPI.getAll()]);
      setData(s.data?.data || []); setSemesters(sem.data?.data || []);
    } catch { toast.error("Failed to load"); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { fetch(); }, [fetch]);

  const handleAdd = async () => {
    if (!form.name || !form.semester) { toast.error("Name and semester are required"); return; }
    setSaving(true);
    try {
      await sectionsAPI.create(form);
      toast.success("Section added"); setShowAdd(false); setForm({ name: "", semester: "" }); fetch();
    } catch (err) { toast.error(err.response?.data?.message || "Failed"); }
    finally { setSaving(false); }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await sectionsAPI.remove(delTarget._id);
      toast.success("Section deleted"); setDelTarget(null); fetch();
    } catch { toast.error("Failed"); }
    finally { setDeleting(false); }
  };

  return (
    <>
      <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 14 }}>
        <button className="btn btn-primary" onClick={() => setShowAdd(true)}>+ Add Section</button>
      </div>
      <div className="card">
        {loading ? <LoadingCenter /> : data.length === 0 ? <EmptyState text="No sections yet." /> : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>Section</th><th>Semester</th><th>Branch</th><th>Actions</th></tr></thead>
              <tbody>
                {data.map((s) => (
                  <tr key={s._id}>
                    <td className="td-name">{s.name}</td>
                    <td>{s.semester ? `Sem ${s.semester.number || s.semester}` : "—"}</td>
                    <td>{s.semester?.branch?.name || "—"}</td>
                    <td><button className="btn-ghost btn-ghost-danger" onClick={() => setDelTarget(s)}>Delete</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      {showAdd && (
        <FormModal title="Add Section" onClose={() => setShowAdd(false)} onSubmit={handleAdd} loading={saving} submitLabel="Add">
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Section Name *</label>
              <input className="form-input" placeholder="e.g. A or B" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value.toUpperCase() })} />
            </div>
            <div className="form-group">
              <label className="form-label">Semester *</label>
              <select className="form-select" value={form.semester} onChange={(e) => setForm({ ...form, semester: e.target.value })}>
                <option value="">Select semester</option>
                {semesters.map((s) => <option key={s._id} value={s._id}>Sem {s.number} — {s.branch?.name || ""}</option>)}
              </select>
            </div>
          </div>
        </FormModal>
      )}
      {delTarget && <ConfirmModal title="Delete Section" message={`Delete section "${delTarget.name}"?`} onConfirm={handleDelete} onCancel={() => setDelTarget(null)} loading={deleting} confirmLabel="Delete" />}
    </>
  );
}
