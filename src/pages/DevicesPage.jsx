import { useState, useEffect, useCallback } from "react";
import toast from "react-hot-toast";
import { devicesAPI } from "../api/services";
import { LoadingCenter, EmptyState, Spinner } from "../components/common";

export default function DevicesPage() {
  const [tab, setTab] = useState("pending");
  const [pending, setPending] = useState([]);
  const [all, setAll] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState(null);

  const fetch = useCallback(async () => {
    setLoading(true);
    try {
      const [p, a] = await Promise.all([
        devicesAPI.getPending(),
        devicesAPI.getAll()
      ]);

      setPending(Array.isArray(p.data?.data) ? p.data.data : []);
      setAll(Array.isArray(a.data?.data) ? a.data.data : []);

    } catch {
      toast.error("Failed to load devices");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetch(); }, [fetch]);

  const handleApprove = async (id) => {
    setActionId(id);
    try {
      await devicesAPI.approve(id);
      toast.success("Device approved");
      fetch();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to approve");
    } finally { setActionId(null); }
  };

  const handleReject = async (id) => {
    setActionId(id + "_reject");
    try {
      await devicesAPI.reject(id);
      toast.success("Device rejected");
      fetch();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to reject");
    } finally { setActionId(null); }
  };

  const approved = all.filter((d) => d.status === "approved");
  const rejected = all.filter((d) => d.status === "rejected");

  return (
    <div>
      <div className="section-header">
        <div className="section-title">Device Approvals</div>
        {pending.length > 0 && (
          <span className="badge badge-red" style={{ fontSize: 12, padding: "5px 12px" }}>
            {pending.length} pending
          </span>
        )}
      </div>

      <div className="tab-row">
        <button className={`tab-btn${tab === "pending" ? " active" : ""}`} onClick={() => setTab("pending")}>
          Pending ({pending.length})
        </button>
        <button className={`tab-btn${tab === "approved" ? " active" : ""}`} onClick={() => setTab("approved")}>
          Approved ({approved.length})
        </button>
        <button className={`tab-btn${tab === "rejected" ? " active" : ""}`} onClick={() => setTab("rejected")}>
          Rejected ({rejected.length})
        </button>
      </div>

      {loading ? <LoadingCenter /> : (
        <>
          {/* Pending */}
          {tab === "pending" && (
            <div>
              {pending.length === 0 ? (
                <div className="card"><EmptyState text="No pending device approvals. All clear!" /></div>
              ) : pending.map((d) => (
                <DeviceCard
                  key={d._id}
                  device={d}
                  onApprove={() => handleApprove(d._id)}
                  onReject={() => handleReject(d._id)}
                  approving={actionId === d._id}
                  rejecting={actionId === d._id + "_reject"}
                />
              ))}
            </div>
          )}

          {/* Approved */}
          {tab === "approved" && (
            <div className="card">
              {approved.length === 0 ? <EmptyState text="No approved devices." /> : (
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr><th>Student</th><th>Device</th><th>IMEI</th><th>Approved On</th></tr>
                    </thead>
                    <tbody>
                      {approved.map((d) => (
                        <tr key={d._id}>
                          <td>
                            <div className="td-name">{d.student?.name || "—"}</div>
                            <div className="td-sub"><code>{d.student?.rollNumber}</code></div>
                          </td>
                          <td>{d.deviceModel || d.model || "—"}</td>
                          <td><code>{d.imei || d.deviceId || "—"}</code></td>
                          <td style={{ fontSize: 12, color: "var(--gray)" }}>{d.approvedAt ? new Date(d.approvedAt).toLocaleDateString() : "—"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* Rejected */}
          {tab === "rejected" && (
            <div className="card">
              {rejected.length === 0 ? <EmptyState text="No rejected devices." /> : (
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr><th>Student</th><th>Device</th><th>Rejected On</th><th>Actions</th></tr>
                    </thead>
                    <tbody>
                      {rejected.map((d) => (
                        <tr key={d._id}>
                          <td>
                            <div className="td-name">{d.student?.name || "—"}</div>
                            <div className="td-sub"><code>{d.student?.rollNumber}</code></div>
                          </td>
                          <td>{d.deviceModel || d.model || "—"}</td>
                          <td style={{ fontSize: 12, color: "var(--gray)" }}>{d.rejectedAt ? new Date(d.rejectedAt).toLocaleDateString() : "—"}</td>
                          <td>
                            <button className="btn-ghost" onClick={() => handleApprove(d._id)} disabled={actionId === d._id}>
                              {actionId === d._id ? <Spinner size={13} /> : "Approve"}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}

function DeviceCard({ device, onApprove, onReject, approving, rejecting }) {
  const registeredAt = device.createdAt ? new Date(device.createdAt) : null;
  const timeAgo = registeredAt ? getTimeAgo(registeredAt) : "—";

  return (
    <div className="device-card">
      <div className="device-info">
        <div className="device-icon">
          <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <rect x="5" y="2" width="14" height="20" rx="2" />
            <line x1="12" y1="18" x2="12.01" y2="18" strokeWidth="3" strokeLinecap="round" />
          </svg>
        </div>
        <div>
          <div className="device-name">
            {device.student?.name || "Unknown Student"}
            <span style={{ color: "var(--gray)", fontWeight: 400, fontSize: 12, marginLeft: 6 }}>
              {device.student?.rollNumber}
            </span>
          </div>
          <div className="device-sub">
            {device.deviceModel || device.model || "Unknown device"}
            {device.imei && ` · IMEI: ${device.imei}`}
            {device.deviceId && ` · ID: ${device.deviceId}`}
            {" · "}
            {timeAgo}
          </div>
        </div>
      </div>
      <div style={{ display: "flex", gap: 8 }}>
        <button className="btn btn-success btn-sm" onClick={onApprove} disabled={approving || rejecting}>
          {approving ? <Spinner size={13} /> : "Approve"}
        </button>
        <button className="btn btn-danger btn-sm" onClick={onReject} disabled={approving || rejecting}>
          {rejecting ? <Spinner size={13} /> : "Reject"}
        </button>
      </div>
    </div>
  );
}

function getTimeAgo(date) {
  const diff = (Date.now() - date.getTime()) / 1000;
  if (diff < 60) return "just now";
  if (diff < 3600) return `${Math.floor(diff / 60)} min ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)} hr ago`;
  return `${Math.floor(diff / 86400)} days ago`;
}
