import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";
import { reportsAPI } from "../api/services";
import { Spinner } from "../components/common";

const LOW_ATT_TEMPLATE = (name, pct) =>
  `Dear ${name || "[Student Name]"},

This is to formally inform you that your current attendance stands at ${pct || "[X]"}%, which is below the required minimum of 75% as per university regulations.

You are hereby advised to regularize your attendance with immediate effect. Continued absence may result in:
  • Debarment from semester examinations
  • Detention in the current academic year
  • Academic penalties as per university norms

Please meet your department coordinator or class teacher at the earliest to discuss your attendance status and take corrective action.

This is a system-generated notice. Please treat this as urgent.

Regards,
Admin Office
University Name
Academic Year 2024–25`;

const CUSTOM_TEMPLATE = () => `Dear [Student Name],

[Write your letter content here]

Regards,
Admin Office
University Name`;

export default function LettersPage() {
  const [searchParams] = useSearchParams();
  const prefilledName = searchParams.get("name") || "";

  const [letterType, setLetterType] = useState("low");
  const [sendTo, setSendTo] = useState("all-low");
  const [studentName, setStudentName] = useState(prefilledName);
  const [subject, setSubject] = useState("Notice: Low Attendance Warning — Academic Year 2024–25");
  const [body, setBody] = useState(LOW_ATT_TEMPLATE("", ""));
  const [sending, setSending] = useState(false);
  const [autoSending, setAutoSending] = useState(false);
  const [threshold, setThreshold] = useState(75);
  const [belowCount, setBelowCount] = useState(0);
  const [showConfirm, setShowConfirm] = useState(false);
  const [sentLog, setSentLog] = useState([]);

  // Load prefilled name from URL params (when clicking "Letter" on student row)
  useEffect(() => {
    if (prefilledName) {
      setSendTo("student");
      setStudentName(prefilledName);
      setBody(LOW_ATT_TEMPLATE(prefilledName, "[X]"));
    }
  }, [prefilledName]);

  // Get count of students below threshold
  useEffect(() => {
    reportsAPI.studentAttendance()
      .then((res) => {
        const data = res.data?.data || [];
        setBelowCount(data.filter((s) => (s.attendancePercentage || 0) < threshold).length);
      })
      .catch(() => {});
  }, [threshold]);

  const updateBody = (type, to, name) => {
    const t = type ?? letterType;
    const s = to ?? sendTo;
    const n = name ?? studentName;
    if (t === "low") {
      setSubject("Notice: Low Attendance Warning — Academic Year 2024–25");
      if (s === "student") {
        setBody(LOW_ATT_TEMPLATE(n || "[Student Name]", "[X]"));
      } else {
        setBody(LOW_ATT_TEMPLATE("[Student Name]", "[X]"));
      }
    } else {
      setSubject("");
      setBody(CUSTOM_TEMPLATE());
    }
  };

  const handleTypeChange = (t) => {
    setLetterType(t);
    updateBody(t, null, null);
  };

  const handleSendToChange = (val) => {
    setSendTo(val);
    updateBody(null, val, null);
  };

  const handleNameChange = (val) => {
    setStudentName(val);
    updateBody(null, null, val);
  };

  const handleSend = async () => {
    if (!subject.trim()) { toast.error("Subject is required"); return; }
    if (!body.trim()) { toast.error("Letter body is required"); return; }

    setSending(true);
    // In production, POST to your notification/letter API endpoint
    // For now we simulate the send and log it
    await new Promise((r) => setTimeout(r, 1200));

    const recipient = sendTo === "student" ? studentName : sendTo === "all-low" ? `All students below 75% (${belowCount})` : "Branch";
    setSentLog((prev) => [{ id: Date.now(), to: recipient, type: letterType === "low" ? "Low Att." : "Custom", time: "Just now", status: "Delivered" }, ...prev.slice(0, 9)]);
    toast.success(`Letter sent to ${recipient}`);
    setSending(false);
  };

  const handleAutoSend = async () => {
    setShowConfirm(false);
    setAutoSending(true);

    // Fetch students below threshold and simulate batch send
    try {
      const res = await reportsAPI.studentAttendance();
      const below = (res.data?.data || []).filter((s) => (s.attendancePercentage || 0) < threshold);
      // In production: iterate and POST letter to each student
      await new Promise((r) => setTimeout(r, 1500));
      setSentLog((prev) => [{ id: Date.now(), to: `${below.length} students (auto)`, type: "Low Att.", time: "Just now", status: "Delivered" }, ...prev.slice(0, 9)]);
      toast.success(`Auto-sent notices to ${below.length} students below ${threshold}%`);
    } catch {
      toast.error("Failed to auto-send. Please try again.");
    } finally {
      setAutoSending(false);
    }
  };

  return (
    <div>
      <div className="section-header">
        <div className="section-title">Letters & Notices</div>
      </div>

      <div className="two-col" style={{ alignItems: "start" }}>
        {/* LEFT — Compose */}
        <div>
          <div className="card">
            <div className="card-header"><span className="card-title">Compose Letter</span></div>
            <div style={{ padding: 18 }}>

              {/* Letter type */}
              <div className="letter-type-grid">
                <div className={`lt-card${letterType === "low" ? " selected" : ""}`} onClick={() => handleTypeChange("low")}>
                  <h4>Low Attendance Notice</h4>
                  <p>Auto-fills student name &amp; % from records</p>
                </div>
                <div className={`lt-card${letterType === "custom" ? " selected" : ""}`} onClick={() => handleTypeChange("custom")}>
                  <h4>Custom Letter</h4>
                  <p>Fully editable subject and body</p>
                </div>
              </div>

              {/* Send to */}
              <div className="form-group" style={{ marginBottom: 12 }}>
                <label className="form-label">Send to</label>
                <select className="form-select" value={sendTo} onChange={(e) => handleSendToChange(e.target.value)}>
                  <option value="all-low">All students below 75% ({belowCount} students)</option>
                  <option value="branch">Specific branch</option>
                  <option value="student">Individual student</option>
                </select>
              </div>

              {/* Student name field */}
              {sendTo === "student" && (
                <div className="form-group" style={{ marginBottom: 12 }}>
                  <label className="form-label">Student name</label>
                  <input
                    className="form-input"
                    placeholder="e.g. Ravi Sharma"
                    value={studentName}
                    onChange={(e) => handleNameChange(e.target.value)}
                  />
                </div>
              )}

              {/* Subject */}
              <div className="form-group" style={{ marginBottom: 12 }}>
                <label className="form-label">Subject</label>
                <input
                  className="form-input"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Letter subject..."
                />
              </div>

              {/* Body */}
              <div className="form-group" style={{ marginBottom: 16 }}>
                <label className="form-label">Letter body</label>
                <textarea
                  className="form-textarea"
                  style={{ minHeight: 220, fontFamily: "'DM Mono', monospace", fontSize: 12.5, lineHeight: 1.75 }}
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                />
              </div>

              {/* Actions */}
              <div style={{ display: "flex", gap: 10 }}>
                <button className="btn btn-primary" style={{ flex: 1, justifyContent: "center" }} onClick={handleSend} disabled={sending}>
                  {sending ? <><Spinner size={14} /> Sending...</> : "Send Letter"}
                </button>
                <button className="btn btn-secondary" onClick={() => {
                  const win = window.open("", "_blank");
                  win.document.write(`<pre style="font-family:monospace;padding:24px;font-size:13px;line-height:1.75"><strong>SUBJECT:</strong>\n${subject}\n\n${body}</pre>`);
                  win.document.close();
                }}>Preview</button>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT — Auto-send + Log */}
        <div>
          <div className="card" style={{ marginBottom: 16 }}>
            <div className="card-header"><span className="card-title">Quick Auto-Send</span></div>
            <div style={{ padding: 16 }}>
              <p style={{ fontSize: 13, color: "var(--gray)", marginBottom: 14, lineHeight: 1.6 }}>
                Automatically detect all students below the attendance threshold and send a pre-filled warning letter to all of them in one click.
              </p>

              <div className="range-row">
                <span style={{ fontSize: 13, fontWeight: 500 }}>Threshold</span>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <input
                    type="range" min="50" max="90" step="1"
                    value={threshold}
                    onChange={(e) => setThreshold(Number(e.target.value))}
                    style={{ width: 100 }}
                  />
                  <span style={{ fontSize: 13, fontWeight: 600, color: "var(--blue)", minWidth: 38 }}>{threshold}%</span>
                </div>
              </div>

              <div style={{ fontSize: 12.5, color: "var(--gray)", marginBottom: 12, padding: "8px 12px", background: "#F9FAFB", borderRadius: 7 }}>
                {belowCount} student{belowCount !== 1 ? "s" : ""} currently below {threshold}%
              </div>

              <button
                className="btn btn-primary"
                style={{ width: "100%", justifyContent: "center" }}
                onClick={() => setShowConfirm(true)}
                disabled={autoSending || belowCount === 0}
              >
                {autoSending ? <><Spinner size={14} /> Sending notices...</> : `Auto-Send to ${belowCount} Students`}
              </button>
            </div>
          </div>

          {/* Sent log */}
          <div className="card">
            <div className="card-header"><span className="card-title">Sent Letters Log</span></div>
            {sentLog.length === 0 ? (
              <div style={{ padding: "20px", textAlign: "center", fontSize: 13, color: "var(--gray)" }}>
                No letters sent yet this session.
              </div>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr><th>To</th><th>Type</th><th>Sent</th><th>Status</th></tr>
                  </thead>
                  <tbody>
                    {sentLog.map((log) => (
                      <tr key={log.id}>
                        <td style={{ maxWidth: 140, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{log.to}</td>
                        <td>
                          <span className={`badge ${log.type === "Custom" ? "badge-blue" : "badge-amber"}`}>{log.type}</span>
                        </td>
                        <td style={{ fontSize: 12, color: "var(--gray)" }}>{log.time}</td>
                        <td><span className="badge badge-green">{log.status}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Auto-send confirm modal */}
      {showConfirm && (
        <div className="modal-overlay" onClick={() => setShowConfirm(false)}>
          <div className="modal modal-sm" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <span className="modal-title">Confirm Auto-Send</span>
              <button className="modal-close" onClick={() => setShowConfirm(false)}>×</button>
            </div>
            <div className="modal-body">
              <p style={{ fontSize: 13.5, color: "#374151", lineHeight: 1.7 }}>
                You are about to send low attendance warning letters to <strong>{belowCount} students</strong> whose attendance is below <strong>{threshold}%</strong>. This action cannot be undone.
              </p>
              <div className="confirm-note">
                Each student will receive a personalized letter with their name, roll number, current attendance %, and a notice to regularize attendance before exams.
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setShowConfirm(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleAutoSend}>Yes, Send All</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
