import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { studentsAPI, branchesAPI, semestersAPI, sectionsAPI, departmentsAPI } from "../api/services";
import { LoadingCenter, EmptyState, Badge, ConfirmModal, FormModal, SearchInput } from "../components/common";
import { attColor, attBadge } from "../components/common";

const DEVICE_STATUS = { approved: "green", pending: "amber", rejected: "red", none: "gray" };

export default function StudentsPage() {
  const navigate = useNavigate();
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState({ branch: "", semester: "", section: "" });
  const [branches, setBranches] = useState([]);
  const [semesters, setSemesters] = useState([]);
  const [sections, setSections] = useState([]);
  const [departments, setDepartments] = useState([]);

  // Modal states
  const [showAdd, setShowAdd] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    name: "", rollNumber: "", email: "", phone: "",
    department: "", branch: "", semester: "", section: "",
  });

  const fetchStudents = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (filters.branch) params.branch = filters.branch;
      if (filters.semester) params.semester = filters.semester;
      if (filters.section) params.section = filters.section;
      const res = await studentsAPI.getAll(params);
      setStudents(res.data?.data?.students || []);
    } catch {
      toast.error("Failed to load students");
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => { fetchStudents(); }, [fetchStudents]);

  useEffect(() => {
    Promise.all([branchesAPI.getAll(), semestersAPI.getAll(), sectionsAPI.getAll(), departmentsAPI.getAll()])
      .then(([b, s, sec, d]) => {
        setBranches(b.data?.data || []);
        setSemesters(s.data?.data || []);
        setSections(sec.data?.data || []);
        setDepartments(d.data?.data || []);
      }).catch(() => {});
  }, []);

  const handleAdd = async () => {
    if (!form.name || !form.rollNumber || !form.email) { toast.error("Name, roll number and email are required."); return; }
    setSaving(true);
    try {
      await studentsAPI.create(form);
      toast.success("Student added successfully");
      setShowAdd(false);
      setForm({ name: "", rollNumber: "", email: "", phone: "", department: "", branch: "", semester: "", section: "" });
      fetchStudents();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to add student");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await studentsAPI.remove(deleteTarget._id);
      toast.success("Student removed");
      setDeleteTarget(null);
      fetchStudents();
    } catch {
      toast.error("Failed to remove student");
    } finally {
      setDeleting(false);
    }
  };

  const filtered = students.filter((s) => {
    const q = search.toLowerCase();
    return !q || s.name?.toLowerCase().includes(q) || s.rollNumber?.toLowerCase().includes(q) || s.email?.toLowerCase().includes(q);
  });

  const setFilter = (key, val) => setFilters((f) => ({ ...f, [key]: val }));

  return (
    <div>
      <div className="section-header">
        <div className="section-title">Students</div>
        <button className="btn btn-primary" onClick={() => setShowAdd(true)}>+ Add Student</button>
      </div>

      <div className="search-row">
        <SearchInput value={search} onChange={setSearch} placeholder="Search by name, roll number or email..." />
        <select className="form-select" style={{ width: 160 }} value={filters.branch} onChange={(e) => setFilter("branch", e.target.value)}>
          <option value="">All Branches</option>
          {branches.map((b) => <option key={b._id} value={b.code || b._id}>{b.name}</option>)}
        </select>
        <select className="form-select" style={{ width: 160 }} value={filters.semester} onChange={(e) => setFilter("semester", e.target.value)}>
          <option value="">All Semesters</option>
          {semesters.map((s) => <option key={s._id} value={s.number || s._id}>{s.name || `Sem ${s.number}`}</option>)}
        </select>
        <select className="form-select" style={{ width: 160 }} value={filters.section} onChange={(e) => setFilter("section", e.target.value)}>
          <option value="">All Sections</option>
          {sections.map((s) => <option key={s._id} value={s.name || s._id}>{s.name}</option>)}
        </select>
      </div>

      <div className="card">
        {loading ? <LoadingCenter /> : filtered.length === 0 ? <EmptyState text="No students found." /> : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Roll No.</th>
                  <th>Branch</th>
                  <th>Sem / Section</th>
                  <th>Device</th>
                  <th>Attendance</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((s) => {
                  const pct = Math.round(s.attendancePercentage || 0);
                  const deviceStatus = s.device?.status || "none";
                  return (
                    <tr key={s._id}>
                      <td>
                        <div className="td-name">{s.name}</div>
                        <div className="td-sub">{s.email}</div>
                      </td>
                      <td><code>{s.rollNumber}</code></td>
                      <td>{s.branch?.name || s.branch || "—"}</td>
                      <td>
                        {s.semester?.number ? `Sem ${s.semester.number}` : "—"}
                        {s.section?.name ? ` / ${s.section.name}` : ""}
                      </td>
                      <td><Badge color={DEVICE_STATUS[deviceStatus] || "gray"}>{deviceStatus}</Badge></td>
                      <td style={{ color: pct ? attColor(pct) : "var(--gray)", fontWeight: 600 }}>
                        {pct ? `${pct}%` : "—"}
                      </td>
                      <td>
                        <button className="btn-ghost" onClick={() => navigate(`/letters?student=${s._id}&name=${encodeURIComponent(s.name)}`)}>Letter</button>
                        <button className="btn-ghost btn-ghost-danger" onClick={() => setDeleteTarget(s)}>Remove</button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add Student Modal */}
      {showAdd && (
        <FormModal title="Add New Student" onClose={() => setShowAdd(false)} onSubmit={handleAdd} loading={saving} submitLabel="Add Student">
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Full Name *</label>
              <input className="form-input" placeholder="e.g. Ravi Sharma" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Roll Number *</label>
              <input className="form-input" placeholder="e.g. CS2024001" value={form.rollNumber} onChange={(e) => setForm({ ...form, rollNumber: e.target.value.toUpperCase() })} />
            </div>
            <div className="form-group">
              <label className="form-label">Email *</label>
              <input className="form-input" type="email" placeholder="student@university.edu" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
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
            <div className="form-group">
              <label className="form-label">Branch</label>
              <select className="form-select" value={form.branch} onChange={(e) => setForm({ ...form, branch: e.target.value })}>
                <option value="">Select branch</option>
                {branches.map((b) => <option key={b._id} value={b._id}>{b.name}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Semester</label>
              <select className="form-select" value={form.semester} onChange={(e) => setForm({ ...form, semester: e.target.value })}>
                <option value="">Select semester</option>
                {semesters.map((s) => <option key={s._id} value={s._id}>{s.name || `Sem ${s.number}`}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Section</label>
              <select className="form-select" value={form.section} onChange={(e) => setForm({ ...form, section: e.target.value })}>
                <option value="">Select section</option>
                {sections.map((s) => <option key={s._id} value={s._id}>{s.name}</option>)}
              </select>
            </div>
          </div>
        </FormModal>
      )}

      {/* Delete Confirm */}
      {deleteTarget && (
        <ConfirmModal
          title="Remove Student"
          message={`Are you sure you want to remove ${deleteTarget.name} (${deleteTarget.rollNumber})? This action cannot be undone.`}
          onConfirm={handleDelete}
          onCancel={() => setDeleteTarget(null)}
          loading={deleting}
          confirmLabel="Remove Student"
        />
      )}
    </div>
  );
}
