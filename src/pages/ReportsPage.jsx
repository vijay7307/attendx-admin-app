import { useState, useEffect } from "react";
import toast from "react-hot-toast";
import { reportsAPI } from "../api/services";
import { LoadingCenter, EmptyState, Badge, ProgressBar, attColor, attBadge } from "../components/common";

export default function ReportsPage() {
  const [deptData, setDeptData] = useState([]);
  const [studentData, setStudentData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [useNavigate] = useState(null);

  useEffect(() => {
    Promise.all([
      reportsAPI.departmentAttendance().catch(() => ({ data: { data: [] } })),
      reportsAPI.studentAttendance().catch(() => ({ data: { data: [] } })),
    ]).then(([dept, students]) => {
      setDeptData(dept.data?.data || []);
      setStudentData(students.data?.data?.records || []);
    }).catch(() => toast.error("Failed to load reports"))
      .finally(() => setLoading(false));
  }, []);

  const totalSessions = deptData.reduce((s, d) => s + (d.totalSessions || 0), 0);
  const belowThreshold = studentData.filter((s) => (s.attendancePercentage || 0) < 75);
  const avgAtt = deptData.length
    ? Math.round(deptData.reduce((s, d) => s + (d.averageAttendance || 0), 0) / deptData.length)
    : 0;

  const filteredStudents = studentData.filter((s) => {
    const q = search.toLowerCase();
    return !q || s.studentName?.toLowerCase().includes(q) || s.name?.toLowerCase().includes(q) || s.rollNumber?.toLowerCase().includes(q);
  });

  const handleExportCSV = () => {
    const rows = [["Student", "Roll No", "Branch", "Present", "Absent", "Total", "Attendance%"]];
    studentData.forEach((s) => {
      rows.push([s.studentName || s.name, s.rollNumber, s.branch?.name || s.branch || "", s.present || 0, s.absent || 0, s.total || 0, Math.round(s.attendancePercentage || 0) + "%"]);
    });
    const csv = rows.map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "attendance_report.csv"; a.click();
    URL.revokeObjectURL(url);
    toast.success("CSV exported");
  };

  if (loading) return <LoadingCenter />;

  return (
    <div>
      {/* Header */}
      <div className="section-header">
        <div className="section-title">Attendance Reports</div>
        <div style={{ display: "flex", gap: 8 }}>
          <button className="btn btn-secondary btn-sm" onClick={handleExportCSV}>Export CSV</button>
        </div>
      </div>

      {/* Stats */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">Overall Attendance</div>
          <div className="stat-value" style={{ color: avgAtt >= 75 ? "var(--green)" : "var(--red)" }}>
            {avgAtt ? `${avgAtt}%` : "—"}
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Total Sessions</div>
          <div className="stat-value">{totalSessions.toLocaleString()}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Students Below 75%</div>
          <div className="stat-value" style={{ color: belowThreshold.length > 0 ? "var(--red)" : "var(--green)" }}>
            {belowThreshold.length}
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Total Students</div>
          <div className="stat-value">{studentData.length}</div>
        </div>
      </div>

      <div className="two-col">
        {/* Branch-wise summary */}
        <div className="card">
          <div className="card-header"><span className="card-title">Branch / Department Summary</span></div>
          <div className="card-body">
            {deptData.length === 0 ? (
              <p style={{ fontSize: 13, color: "var(--gray)", textAlign: "center" }}>No data available.</p>
            ) : deptData.map((d) => {
              const pct = Math.round(d.averageAttendance || 0);
              return (
                <div className="att-row" key={d._id}>
                  <span className="att-name" style={{ width: 100 }}>{d.departmentName || d.name || "—"}</span>
                  <ProgressBar value={pct} />
                  <span className="att-pct" style={{ color: attColor(pct) }}>{pct}%</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Students below threshold */}
        <div className="card">
          <div className="card-header">
            <span className="card-title">Students Below 75%</span>
            <span className="badge badge-red">{belowThreshold.length}</span>
          </div>
          {belowThreshold.length === 0 ? (
            <div style={{ padding: 20 }}><EmptyState text="All students above threshold." /></div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead><tr><th>Student</th><th>Attendance</th></tr></thead>
                <tbody>
                  {belowThreshold.slice(0, 10).map((s) => {
                    const pct = Math.round(s.attendancePercentage || 0);
                    return (
                      <tr key={s._id || s.studentId}>
                        <td>
                          <div className="td-name">{s.studentName || s.name}</div>
                          <div className="td-sub"><code>{s.rollNumber}</code></div>
                        </td>
                        <td style={{ color: attColor(pct), fontWeight: 600 }}>{pct}%</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Detailed student table */}
      <div className="card">
        <div className="card-header">
          <span className="card-title">Student-wise Detailed Report</span>
          <input
            className="form-input"
            placeholder="Search student..."
            style={{ width: 220 }}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        {filteredStudents.length === 0 ? <EmptyState text="No students found." /> : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Roll No.</th>
                  <th>Branch</th>
                  <th>Present</th>
                  <th>Absent</th>
                  <th>Total</th>
                  <th>Attendance</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredStudents.map((s) => {
                  const pct = Math.round(s.attendancePercentage || 0);
                  return (
                    <tr key={s._id || s.studentId}>
                      <td className="td-name">{s.studentName || s.name || "—"}</td>
                      <td><code>{s.rollNumber || "—"}</code></td>
                      <td>{s.branch?.name || s.branch || "—"}</td>
                      <td>{s.present ?? "—"}</td>
                      <td>{s.absent ?? "—"}</td>
                      <td>{s.total ?? "—"}</td>
                      <td>
                        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                          <ProgressBar value={pct} />
                          <span style={{ minWidth: 36, fontSize: 13 }}>{pct}%</span>
                        </div>
                      </td>
                      <td>
                        <Badge color={attBadge(pct)}>
                          {pct >= 75 ? "Safe" : pct >= 65 ? "At Risk" : "Critical"}
                        </Badge>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
