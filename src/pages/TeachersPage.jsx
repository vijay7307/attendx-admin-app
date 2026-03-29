import { useState, useEffect, useCallback } from "react";
import toast from "react-hot-toast";
import { teachersAPI, departmentsAPI } from "../api/services";
import { LoadingCenter, EmptyState, ConfirmModal, FormModal, SearchInput } from "../components/common";

export default function TeachersPage() {
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [departments, setDepartments] = useState([]);
  const [filterDept, setFilterDept] = useState("");
  const [showAdd, setShowAdd] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ name: "", employeeId: "", email: "", phone: "", department: "" });

  const fetchTeachers = useCallback(async () => {
    setLoading(true);
    try {
      const params = filterDept ? { department: filterDept } : {};
      const res = await teachersAPI.getAll(params);
      setTeachers(res.data?.data || []);
    } catch { toast.error("Failed to load teachers"); }
    finally { setLoading(false); }
  }, [filterDept]);

  useEffect(() => { fetchTeachers(); }, [fetchTeachers]);
  useEffect(() => {
    departmentsAPI.getAll().then((r) => setDepartments(r.data?.data || [])).catch(() => {});
  }, []);

  const handleAdd = async () => {
    if (!form.name || !form.email) { toast.error("Name and email are required."); return; }
    setSaving(true);
    try {
      await teachersAPI.create(form);
      toast.success("Teacher added");
      setShowAdd(false);
      setForm({ name: "", employeeId: "", email: "", phone: "", department: "" });
      fetchTeachers();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to add teacher");
    } finally { setSaving(false); }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await teachersAPI.remove(deleteTarget._id);
      toast.success("Teacher removed");
      setDeleteTarget(null);
      fetchTeachers();
    } catch { toast.error("Failed to remove teacher"); }
    finally { setDeleting(false); }
  };

  const filtered = teachers.filter((t) => {
    const q = search.toLowerCase();
    return !q || t.name?.toLowerCase().includes(q) || t.email?.toLowerCase().includes(q) || t.employeeId?.toLowerCase().includes(q);
  });

  return (
    <div>
      <div className="section-header">
        <div className="section-title">Teachers</div>
        <button className="btn btn-primary" onClick={() => setShowAdd(true)}>+ Add Teacher</button>
      </div>

      <div className="search-row">
        <SearchInput value={search} onChange={setSearch} placeholder="Search by name, email or employee ID..." />
        <select className="form-select" style={{ width: 200 }} value={filterDept} onChange={(e) => setFilterDept(e.target.value)}>
          <option value="">All Departments</option>
          {departments.map((d) => <option key={d._id} value={d._id}>{d.name}</option>)}
        </select>
      </div>

      <div className="card">
        {loading ? <LoadingCenter /> : filtered.length === 0 ? <EmptyState text="No teachers found." /> : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Teacher</th>
                  <th>Employee ID</th>
                  <th>Department</th>
                  <th>Phone</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((t) => (
                  <tr key={t._id}>
                    <td>
                      <div className="td-name">{t.name}</div>
                      <div className="td-sub">{t.email}</div>
                    </td>
                    <td><code>{t.employeeId || "—"}</code></td>
                    <td>{t.department?.name || t.department || "—"}</td>
                    <td>{t.phone || "—"}</td>
                    <td>
                      <button className="btn-ghost btn-ghost-danger" onClick={() => setDeleteTarget(t)}>Remove</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showAdd && (
        <FormModal title="Add New Teacher" onClose={() => setShowAdd(false)} onSubmit={handleAdd} loading={saving} submitLabel="Add Teacher">
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Full Name *</label>
              <input className="form-input" placeholder="e.g. Dr. A. Mishra" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Employee ID</label>
              <input className="form-input" placeholder="e.g. TCH005" value={form.employeeId} onChange={(e) => setForm({ ...form, employeeId: e.target.value })} />
            </div>
            <div className="form-group full">
              <label className="form-label">Email *</label>
              <input className="form-input" type="email" placeholder="faculty@university.edu" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Phone</label>
              <input className="form-input" placeholder="+91 XXXXX XXXXX" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Department</label>
              <select className="form-select" value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })}>
                <option value="">Select department</option>
                {departments.map((d) => <option key={d._id} value={d._id}>{d.name}</option>)}
              </select>
            </div>
          </div>
        </FormModal>
      )}

      {deleteTarget && (
        <ConfirmModal
          title="Remove Teacher"
          message={`Remove ${deleteTarget.name} from the system? This cannot be undone.`}
          onConfirm={handleDelete}
          onCancel={() => setDeleteTarget(null)}
          loading={deleting}
          confirmLabel="Remove"
        />
      )}
    </div>
  );
}
