import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { reportsAPI, devicesAPI } from "../api/services";
import { LoadingCenter, Badge, ProgressBar, attColor, attBadge } from "../components/common";

export default function DashboardPage() {
  const navigate = useNavigate();
  const [deptReport, setDeptReport] = useState([]);
  const [studentReport, setStudentReport] = useState([]);
  const [pending, setPending] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([
      reportsAPI.departmentAttendance().catch(() => ({ data: { data: [] } })),
      reportsAPI.studentAttendance({ limit: 5, sort: "asc" }).catch(() => ({ data: { data: [] } })),
      devicesAPI.getPending().catch(() => ({ data: { data: [] } })),
    ]).then(([dept, students, devs]) => {
      console.log("DEVS DATA:", JSON.stringify(students.data, null, 2));
      setDeptReport(dept.data?.data || []);
      setStudentReport(students.data?.data?.records || []);
      setPending(devs.data?.data?.devices || []);
    }).catch(() => setError("Failed to load dashboard data."))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingCenter />;

  const totalStudents = deptReport.reduce((s, d) => s + (d.totalStudents || 0), 0);
  const avgAtt = deptReport.length
    ? Math.round(deptReport.reduce((s, d) => s + (d.averageAttendance || 0), 0) / deptReport.length)
    : 0;
  const belowThreshold = studentReport.filter((s) => (s.attendancePercentage || 0) < 75);

  return (
    <div>
      {error && <div className="alert alert-danger">{error}</div>}

      {/* Stat cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">Total Students</div>
          <div className="stat-value">{totalStudents || "—"}</div>
          <div className="stat-sub">Across all departments</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Departments</div>
          <div className="stat-value">{deptReport.length || "—"}</div>
          <div className="stat-sub">Active this semester</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Avg Attendance</div>
          <div className="stat-value" style={{ color: avgAtt >= 75 ? "var(--green)" : "var(--red)" }}>
            {avgAtt ? `${avgAtt}%` : "—"}
          </div>
          <div className="stat-sub">University-wide</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Pending Devices</div>
          <div className="stat-value" style={{ color: pending.length > 0 ? "var(--red)" : "var(--green)" }}>
            {pending.length}
          </div>
          <div
            className="stat-sub"
            onClick={() => navigate("/devices")}
            style={{ color: "var(--blue)", cursor: "pointer", textDecoration: "underline" }}
          >
            {pending.length > 0 ? "Review now →" : "All clear"}
          </div>
        </div>
      </div>

      {/* Warning banner */}
      {belowThreshold.length > 0 && (
        <div
          className="alert alert-warning"
          style={{ cursor: "pointer" }}
          onClick={() => navigate("/letters")}
        >
          <svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
            <line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" />
          </svg>
          <strong>{belowThreshold.length} students</strong>&nbsp;have attendance below 75%. Click to send notices →
        </div>
      )}

      <div className="two-col">
        {/* Low attendance */}
        <div className="card">
          <div className="card-header">
            <span className="card-title">Low Attendance — At Risk</span>
            <button className="btn btn-primary btn-sm" onClick={() => navigate("/letters")}>Send Letters</button>
          </div>
          <div className="card-body">
            {studentReport.length === 0 ? (
              <p style={{ fontSize: 13, color: "var(--gray)", textAlign: "center", padding: "16px 0" }}>No data available.</p>
            ) : (
              studentReport.slice(0, 7).map((s) => {
                const pct = Math.round(s.attendancePercentage || 0);
                return (
                  <div className="att-row" key={s._id || s.studentId}>
                    <span className="att-name">{s.studentName || s.name || "Student"}</span>
                    <ProgressBar value={pct} />
                    <span className="att-pct" style={{ color: attColor(pct) }}>{pct}%</span>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Pending devices */}
        <div className="card">
          <div className="card-header">
            <span className="card-title">Pending Device Approvals</span>
            <button className="btn btn-secondary btn-sm" onClick={() => navigate("/devices")}>View All</button>
          </div>
          <div>
            {pending.length === 0 ? (
              <div className="activity-item"><p style={{ fontSize: 13, color: "var(--gray)" }}>No pending approvals.</p></div>
            ) : (
              pending.slice(0, 5).map((d) => (
                <div className="activity-item" key={d._id}>
                  <div className="activity-dot" style={{ background: "var(--amber)" }} />
                  <div>
                    <p style={{ fontSize: 12.5, fontWeight: 500 }}>{d.student?.name || "Unknown Student"}</p>
                    <span style={{ fontSize: 11.5, color: "var(--gray)" }}>{d.deviceModel || d.model || "Device"} · pending approval</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Department table */}
      <div className="card">
        <div className="card-header">
          <span className="card-title">Department-wise Attendance</span>
          <button className="btn btn-secondary btn-sm" onClick={() => navigate("/reports")}>Full Report</button>
        </div>
        {deptReport.length === 0 ? (
          <div style={{ padding: 24, textAlign: "center", color: "var(--gray)", fontSize: 13 }}>No department data available.</div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Department</th>
                  <th>Students</th>
                  <th>Avg Attendance</th>
                  <th>Below 75%</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {deptReport.map((d) => {
                  const pct = Math.round(d.averageAttendance || 0);
                  return (
                    <tr key={d._id || d.departmentId}>
                      <td className="td-name">{d.departmentName || d.name}</td>
                      <td>{d.totalStudents || 0}</td>
                      <td>
                        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                          <ProgressBar value={pct} />
                          <span style={{ minWidth: 36, fontSize: 13 }}>{pct}%</span>
                        </div>
                      </td>
                      <td><Badge color={d.belowThreshold > 10 ? "red" : "amber"}>{d.belowThreshold || 0}</Badge></td>
                      <td><Badge color={pct >= 75 ? "green" : pct >= 65 ? "amber" : "red"}>{pct >= 75 ? "Good" : pct >= 65 ? "Warning" : "Critical"}</Badge></td>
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
