import { useState, useEffect, useCallback } from "react";
import toast from "react-hot-toast";
import { classroomsAPI, beaconsAPI } from "../api/services";
import { LoadingCenter, EmptyState, ConfirmModal, FormModal } from "../components/common";

export default function ClassroomsPage() {
  const [tab, setTab] = useState("classrooms");
  return (
    <div>
      <div className="section-header"><div className="section-title">Classrooms & Beacons</div></div>
      <div className="tab-row">
        <button className={`tab-btn${tab === "classrooms" ? " active" : ""}`} onClick={() => setTab("classrooms")}>Classrooms</button>
        <button className={`tab-btn${tab === "beacons" ? " active" : ""}`} onClick={() => setTab("beacons")}>BLE Beacons</button>
      </div>
      {tab === "classrooms" && <ClassroomsTab />}
      {tab === "beacons" && <BeaconsTab />}
    </div>
  );
}

function ClassroomsTab() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [saving, setSaving] = useState(false);
  const [delTarget, setDelTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [form, setForm] = useState({ name: "", building: "", floor: "", capacity: "", latitude: "", longitude: "", geofenceRadius: "20" });

  const fetch = useCallback(async () => {
    setLoading(true);
    try { setData((await classroomsAPI.getAll()).data?.data || []); }
    catch { toast.error("Failed to load classrooms"); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { fetch(); }, [fetch]);

  const handleAdd = async () => {
    if (!form.name) { toast.error("Classroom name is required"); return; }
    setSaving(true);
    try {
      await classroomsAPI.create({
        ...form,
        capacity: Number(form.capacity) || 0,
        latitude: parseFloat(form.latitude) || 0,
        longitude: parseFloat(form.longitude) || 0,
        geofenceRadius: Number(form.geofenceRadius) || 20,
      });
      toast.success("Classroom added");
      setShowAdd(false);
      setForm({ name: "", building: "", floor: "", capacity: "", latitude: "", longitude: "", geofenceRadius: "20" });
      fetch();
    } catch (err) { toast.error(err.response?.data?.message || "Failed"); }
    finally { setSaving(false); }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await classroomsAPI.remove(delTarget._id);
      toast.success("Classroom deleted"); setDelTarget(null); fetch();
    } catch { toast.error("Failed to delete"); }
    finally { setDeleting(false); }
  };

  return (
    <>
      <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 14 }}>
        <button className="btn btn-primary" onClick={() => setShowAdd(true)}>+ Add Classroom</button>
      </div>
      <div className="card">
        {loading ? <LoadingCenter /> : data.length === 0 ? <EmptyState text="No classrooms yet." /> : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Classroom</th>
                  <th>Building / Floor</th>
                  <th>Capacity</th>
                  <th>GPS Coordinates</th>
                  <th>Geofence Radius</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {data.map((c) => (
                  <tr key={c._id}>
                    <td className="td-name">{c.name}</td>
                    <td>{[c.building, c.floor ? `Floor ${c.floor}` : ""].filter(Boolean).join(", ") || "—"}</td>
                    <td>{c.capacity || "—"}</td>
                    <td>
                      {c.latitude && c.longitude
                        ? <code>{c.latitude.toFixed(5)}, {c.longitude.toFixed(5)}</code>
                        : "—"}
                    </td>
                    <td>{c.geofenceRadius ? `${c.geofenceRadius}m` : "—"}</td>
                    <td>
                      <button className="btn-ghost btn-ghost-danger" onClick={() => setDelTarget(c)}>Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showAdd && (
        <FormModal title="Add Classroom" onClose={() => setShowAdd(false)} onSubmit={handleAdd} loading={saving} submitLabel="Add">
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Classroom Name *</label>
              <input className="form-input" placeholder="e.g. Room 301" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Building</label>
              <input className="form-input" placeholder="e.g. Main Block" value={form.building} onChange={(e) => setForm({ ...form, building: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Floor</label>
              <input className="form-input" type="number" placeholder="e.g. 3" value={form.floor} onChange={(e) => setForm({ ...form, floor: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Capacity</label>
              <input className="form-input" type="number" placeholder="e.g. 60" value={form.capacity} onChange={(e) => setForm({ ...form, capacity: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Latitude</label>
              <input className="form-input" placeholder="e.g. 22.09123" value={form.latitude} onChange={(e) => setForm({ ...form, latitude: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Longitude</label>
              <input className="form-input" placeholder="e.g. 82.01456" value={form.longitude} onChange={(e) => setForm({ ...form, longitude: e.target.value })} />
            </div>
            <div className="form-group full">
              <label className="form-label">Geofence Radius (meters)</label>
              <input className="form-input" type="number" placeholder="Default: 20" value={form.geofenceRadius} onChange={(e) => setForm({ ...form, geofenceRadius: e.target.value })} />
            </div>
          </div>
        </FormModal>
      )}

      {delTarget && (
        <ConfirmModal title="Delete Classroom" message={`Delete "${delTarget.name}"? Linked beacons may be affected.`} onConfirm={handleDelete} onCancel={() => setDelTarget(null)} loading={deleting} confirmLabel="Delete" />
      )}
    </>
  );
}

function BeaconsTab() {
  const [data, setData] = useState([]);
  const [classrooms, setClassrooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [saving, setSaving] = useState(false);
  const [delTarget, setDelTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [form, setForm] = useState({ uuid: "", major: "", minor: "", classroom: "", txPower: "" });

  const fetch = useCallback(async () => {
    setLoading(true);
    try {
      const [b, c] = await Promise.all([beaconsAPI.getAll(), classroomsAPI.getAll()]);
      setData(b.data?.data || []); setClassrooms(c.data?.data || []);
    } catch { toast.error("Failed to load beacons"); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { fetch(); }, [fetch]);

  const handleAdd = async () => {
    if (!form.uuid || !form.classroom) { toast.error("UUID and classroom are required"); return; }
    setSaving(true);
    try {
      await beaconsAPI.create({ ...form, major: Number(form.major) || 0, minor: Number(form.minor) || 0, txPower: Number(form.txPower) || -59 });
      toast.success("Beacon added");
      setShowAdd(false);
      setForm({ uuid: "", major: "", minor: "", classroom: "", txPower: "" });
      fetch();
    } catch (err) { toast.error(err.response?.data?.message || "Failed"); }
    finally { setSaving(false); }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await beaconsAPI.remove(delTarget._id);
      toast.success("Beacon deleted"); setDelTarget(null); fetch();
    } catch { toast.error("Failed"); }
    finally { setDeleting(false); }
  };

  return (
    <>
      <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 14 }}>
        <button className="btn btn-primary" onClick={() => setShowAdd(true)}>+ Add Beacon</button>
      </div>
      <div className="card">
        {loading ? <LoadingCenter /> : data.length === 0 ? <EmptyState text="No beacons configured yet." /> : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Beacon UUID</th>
                  <th>Major / Minor</th>
                  <th>Classroom</th>
                  <th>Tx Power</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {data.map((b) => (
                  <tr key={b._id}>
                    <td><code style={{ fontSize: 11.5 }}>{b.uuid}</code></td>
                    <td><code>{b.major ?? "—"} / {b.minor ?? "—"}</code></td>
                    <td>{b.classroom?.name || "—"}</td>
                    <td>{b.txPower != null ? `${b.txPower} dBm` : "—"}</td>
                    <td>
                      <button className="btn-ghost btn-ghost-danger" onClick={() => setDelTarget(b)}>Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showAdd && (
        <FormModal title="Add BLE Beacon" onClose={() => setShowAdd(false)} onSubmit={handleAdd} loading={saving} submitLabel="Add Beacon">
          <div className="form-grid">
            <div className="form-group full">
              <label className="form-label">Beacon UUID *</label>
              <input className="form-input" placeholder="e.g. E2C56DB5-DFFB-48D2-B060-D0F5A71096E0" value={form.uuid} onChange={(e) => setForm({ ...form, uuid: e.target.value })} style={{ fontFamily: "monospace", fontSize: 12 }} />
            </div>
            <div className="form-group">
              <label className="form-label">Major</label>
              <input className="form-input" type="number" placeholder="e.g. 1" value={form.major} onChange={(e) => setForm({ ...form, major: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Minor</label>
              <input className="form-input" type="number" placeholder="e.g. 1" value={form.minor} onChange={(e) => setForm({ ...form, minor: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Classroom *</label>
              <select className="form-select" value={form.classroom} onChange={(e) => setForm({ ...form, classroom: e.target.value })}>
                <option value="">Select classroom</option>
                {classrooms.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Tx Power (dBm)</label>
              <input className="form-input" type="number" placeholder="Default: -59" value={form.txPower} onChange={(e) => setForm({ ...form, txPower: e.target.value })} />
            </div>
          </div>
        </FormModal>
      )}

      {delTarget && (
        <ConfirmModal title="Delete Beacon" message={`Delete beacon with UUID "${delTarget.uuid?.slice(0, 20)}..."?`} onConfirm={handleDelete} onCancel={() => setDelTarget(null)} loading={deleting} confirmLabel="Delete" />
      )}
    </>
  );
}
