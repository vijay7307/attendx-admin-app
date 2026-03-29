import { useState, useEffect, useCallback } from "react";
import toast from "react-hot-toast";
import { subjectsAPI, courseOfferingsAPI, enrollmentsAPI, branchesAPI, semestersAPI, teachersAPI, sectionsAPI } from "../api/services";
import { LoadingCenter, EmptyState, ConfirmModal, FormModal } from "../components/common";

export default function CoursesPage() {
  const [tab, setTab] = useState("subjects");
  return (
    <div>
      <div className="section-header"><div className="section-title">Subjects & Courses</div></div>
      <div className="tab-row">
        {["subjects", "offerings", "enrollments"].map((t) => (
          <button key={t} className={`tab-btn${tab === t ? " active" : ""}`} onClick={() => setTab(t)}>
            {t === "subjects" ? "Subjects" : t === "offerings" ? "Course Offerings" : "Enrollments"}
          </button>
        ))}
      </div>
      {tab === "subjects" && <SubjectsTab />}
      {tab === "offerings" && <OfferingsTab />}
      {tab === "enrollments" && <EnrollmentsTab />}
    </div>
  );
}

function SubjectsTab() {
  const [data, setData] = useState([]);
  const [branches, setBranches] = useState([]);
  const [semesters, setSemesters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [saving, setSaving] = useState(false);
  const [delTarget, setDelTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [form, setForm] = useState({ name: "", code: "", credits: "", branch: "", semester: "" });

  const fetch = useCallback(async () => {
    setLoading(true);
    try {
      const [s, b, sem] = await Promise.all([subjectsAPI.getAll(), branchesAPI.getAll(), semestersAPI.getAll()]);
      setData(s.data?.data || []); setBranches(b.data?.data || []); setSemesters(sem.data?.data || []);
    } catch { toast.error("Failed to load"); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { fetch(); }, [fetch]);

  const handleAdd = async () => {
    if (!form.name || !form.code) { toast.error("Name and code are required"); return; }
    setSaving(true);
    try {
      await subjectsAPI.create({ ...form, credits: Number(form.credits) || 0 });
      toast.success("Subject added"); setShowAdd(false); setForm({ name: "", code: "", credits: "", branch: "", semester: "" }); fetch();
    } catch (err) { toast.error(err.response?.data?.message || "Failed"); }
    finally { setSaving(false); }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await subjectsAPI.remove(delTarget._id);
      toast.success("Subject deleted"); setDelTarget(null); fetch();
    } catch { toast.error("Failed"); }
    finally { setDeleting(false); }
  };

  return (
    <>
      <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 14 }}>
        <button className="btn btn-primary" onClick={() => setShowAdd(true)}>+ Add Subject</button>
      </div>
      <div className="card">
        {loading ? <LoadingCenter /> : data.length === 0 ? <EmptyState text="No subjects yet." /> : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>Subject</th><th>Code</th><th>Credits</th><th>Branch</th><th>Semester</th><th>Actions</th></tr></thead>
              <tbody>
                {data.map((s) => (
                  <tr key={s._id}>
                    <td className="td-name">{s.name}</td>
                    <td><code>{s.code}</code></td>
                    <td>{s.credits || "—"}</td>
                    <td>{s.branch?.name || s.branch || "—"}</td>
                    <td>{s.semester ? `Sem ${s.semester.number || s.semester}` : "—"}</td>
                    <td>
                      <button className="btn-ghost btn-ghost-danger" onClick={() => setDelTarget(s)}>Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      {showAdd && (
        <FormModal title="Add Subject" onClose={() => setShowAdd(false)} onSubmit={handleAdd} loading={saving} submitLabel="Add">
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Subject Name *</label>
              <input className="form-input" placeholder="e.g. Data Structures" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Code *</label>
              <input className="form-input" placeholder="e.g. CS301" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} />
            </div>
            <div className="form-group">
              <label className="form-label">Credits</label>
              <input className="form-input" type="number" min="1" max="6" placeholder="e.g. 4" value={form.credits} onChange={(e) => setForm({ ...form, credits: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Branch</label>
              <select className="form-select" value={form.branch} onChange={(e) => setForm({ ...form, branch: e.target.value })}>
                <option value="">Select branch</option>
                {branches.map((b) => <option key={b._id} value={b._id}>{b.name}</option>)}
              </select>
            </div>
            <div className="form-group full">
              <label className="form-label">Semester</label>
              <select className="form-select" value={form.semester} onChange={(e) => setForm({ ...form, semester: e.target.value })}>
                <option value="">Select semester</option>
                {semesters.map((s) => <option key={s._id} value={s._id}>Sem {s.number} — {s.branch?.name || ""}</option>)}
              </select>
            </div>
          </div>
        </FormModal>
      )}
      {delTarget && <ConfirmModal title="Delete Subject" message={`Delete "${delTarget.name}"?`} onConfirm={handleDelete} onCancel={() => setDelTarget(null)} loading={deleting} confirmLabel="Delete" />}
    </>
  );
}

function OfferingsTab() {
  const [data, setData] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [sections, setSections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [saving, setSaving] = useState(false);
  const [delTarget, setDelTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [form, setForm] = useState({ subject: "", teacher: "", section: "", academicYear: "" });

  const fetch = useCallback(async () => {
    setLoading(true);
    try {
      const [o, s, t, sec] = await Promise.all([courseOfferingsAPI.getAll(), subjectsAPI.getAll(), teachersAPI.getAll(), sectionsAPI.getAll()]);
      setData(o.data?.data || []); setSubjects(s.data?.data || []); setTeachers(t.data?.data || []); setSections(sec.data?.data || []);
    } catch { toast.error("Failed to load"); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { fetch(); }, [fetch]);

  const handleAdd = async () => {
    if (!form.subject || !form.teacher || !form.section) { toast.error("Subject, teacher, and section are required"); return; }
    setSaving(true);
    try {
      await courseOfferingsAPI.create(form);
      toast.success("Course offering created"); setShowAdd(false); setForm({ subject: "", teacher: "", section: "", academicYear: "" }); fetch();
    } catch (err) { toast.error(err.response?.data?.message || "Failed"); }
    finally { setSaving(false); }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await courseOfferingsAPI.remove(delTarget._id);
      toast.success("Offering deleted"); setDelTarget(null); fetch();
    } catch { toast.error("Failed"); }
    finally { setDeleting(false); }
  };

  return (
    <>
      <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 14 }}>
        <button className="btn btn-primary" onClick={() => setShowAdd(true)}>+ Add Offering</button>
      </div>
      <div className="card">
        {loading ? <LoadingCenter /> : data.length === 0 ? <EmptyState text="No course offerings yet." /> : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>Subject</th><th>Teacher</th><th>Section</th><th>Academic Year</th><th>Actions</th></tr></thead>
              <tbody>
                {data.map((o) => (
                  <tr key={o._id}>
                    <td className="td-name">{o.subject?.name || "—"} {o.subject?.code && <code style={{ marginLeft: 4 }}>{o.subject.code}</code>}</td>
                    <td>{o.teacher?.name || "—"}</td>
                    <td>{o.section?.name || "—"}</td>
                    <td>{o.academicYear || "—"}</td>
                    <td><button className="btn-ghost btn-ghost-danger" onClick={() => setDelTarget(o)}>Delete</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      {showAdd && (
        <FormModal title="Add Course Offering" onClose={() => setShowAdd(false)} onSubmit={handleAdd} loading={saving} submitLabel="Create">
          <div className="form-grid">
            <div className="form-group full">
              <label className="form-label">Subject *</label>
              <select className="form-select" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })}>
                <option value="">Select subject</option>
                {subjects.map((s) => <option key={s._id} value={s._id}>{s.name} ({s.code})</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Teacher *</label>
              <select className="form-select" value={form.teacher} onChange={(e) => setForm({ ...form, teacher: e.target.value })}>
                <option value="">Select teacher</option>
                {teachers.map((t) => <option key={t._id} value={t._id}>{t.name}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Section *</label>
              <select className="form-select" value={form.section} onChange={(e) => setForm({ ...form, section: e.target.value })}>
                <option value="">Select section</option>
                {sections.map((s) => <option key={s._id} value={s._id}>{s.name}</option>)}
              </select>
            </div>
            <div className="form-group full">
              <label className="form-label">Academic Year</label>
              <input className="form-input" placeholder="e.g. 2024-25" value={form.academicYear} onChange={(e) => setForm({ ...form, academicYear: e.target.value })} />
            </div>
          </div>
        </FormModal>
      )}
      {delTarget && <ConfirmModal title="Delete Offering" message="Delete this course offering?" onConfirm={handleDelete} onCancel={() => setDelTarget(null)} loading={deleting} confirmLabel="Delete" />}
    </>
  );
}

function EnrollmentsTab() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [delTarget, setDelTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetch = useCallback(async () => {
    setLoading(true);
    try { setData((await enrollmentsAPI.getAll()).data?.data || []); }
    catch { toast.error("Failed to load enrollments"); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { fetch(); }, [fetch]);

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await enrollmentsAPI.remove(delTarget._id);
      toast.success("Enrollment removed"); setDelTarget(null); fetch();
    } catch { toast.error("Failed"); }
    finally { setDeleting(false); }
  };

  return (
    <>
      <div className="card">
        {loading ? <LoadingCenter /> : data.length === 0 ? <EmptyState text="No enrollments found." /> : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>Student</th><th>Course Offering</th><th>Enrolled On</th><th>Actions</th></tr></thead>
              <tbody>
                {data.map((e) => (
                  <tr key={e._id}>
                    <td className="td-name">{e.student?.name || "—"}<div className="td-sub"><code>{e.student?.rollNumber}</code></div></td>
                    <td>{e.courseOffering?.subject?.name || "—"} — {e.courseOffering?.teacher?.name || "—"}</td>
                    <td style={{ fontSize: 12, color: "var(--gray)" }}>{e.createdAt ? new Date(e.createdAt).toLocaleDateString() : "—"}</td>
                    <td><button className="btn-ghost btn-ghost-danger" onClick={() => setDelTarget(e)}>Remove</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      {delTarget && <ConfirmModal title="Remove Enrollment" message="Remove this student from the course?" onConfirm={handleDelete} onCancel={() => setDelTarget(null)} loading={deleting} confirmLabel="Remove" />}
    </>
  );
}
